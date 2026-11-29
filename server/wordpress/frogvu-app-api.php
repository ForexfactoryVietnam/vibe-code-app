<?php
/**
 * Plugin Name: FrogVu App API
 * Description: REST API cho app FrogVu (iOS/Android): diễn đàn bbPress (đọc, đăng chủ đề, trả lời), đăng nhập app bằng tài khoản frogvu.com (kể cả Google/X qua Loginizer), đồng bộ tiến độ học + nhật ký, lịch kinh tế có bộ nhớ đệm.
 * Version: 1.2
 *
 * Cài đặt: chép file này vào wp-content/mu-plugins/ (cạnh frogvu-tweaks.php).
 * Namespace: /wp-json/frogvu/v1/
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

define( 'FROGVU_APP_NS', 'frogvu/v1' );
define( 'FROGVU_APP_SCHEME', 'frogvu://auth' );
define( 'FROGVU_APP_TOKEN_META', '_frogvu_app_tokens' );
define( 'FROGVU_APP_SYNC_META', '_frogvu_app_sync' );
define( 'FROGVU_APP_MAX_TOKENS', 10 );
define( 'FROGVU_APP_SYNC_MAX_BYTES', 300000 );

/* -------------------------------------------------------------------------
 * 1. Đăng nhập app: luồng giống OAuth + PKCE.
 *    App mở trình duyệt tới /?frogvu_app_login=1&challenge=...&state=...
 *    -> người dùng đăng nhập như trên web (mật khẩu, Google, X)
 *    -> trang xác nhận "Cho phép app FrogVu đăng nhập?"
 *    -> chuyển về frogvu://auth?code=...&state=...
 *    -> app gửi POST /auth/token {code, verifier} để lấy token.
 * ---------------------------------------------------------------------- */

add_action( 'template_redirect', 'frogvu_app_login_page', 1 );
function frogvu_app_login_page() {
	if ( empty( $_GET['frogvu_app_login'] ) ) { return; }
	nocache_headers();

	$challenge = isset( $_GET['challenge'] ) ? preg_replace( '/[^A-Za-z0-9_-]/', '', wp_unslash( $_GET['challenge'] ) ) : '';
	$state     = isset( $_GET['state'] ) ? preg_replace( '/[^A-Za-z0-9_-]/', '', wp_unslash( $_GET['state'] ) ) : '';
	if ( strlen( $challenge ) < 43 || strlen( $state ) < 16 ) {
		wp_die( 'Yêu cầu đăng nhập không hợp lệ. Hãy mở lại từ ứng dụng FrogVu.', 'FrogVu', array( 'response' => 400 ) );
	}

	$platform = ( isset( $_GET['platform'] ) && 'ios' === $_GET['platform'] ) ? 'ios' : '';
	$self     = add_query_arg( array_filter( array( 'frogvu_app_login' => 1, 'challenge' => $challenge, 'state' => $state, 'platform' => $platform ) ), home_url( '/' ) );
	if ( ! is_user_logged_in() ) {
		wp_safe_redirect( wp_login_url( $self ) );
		exit;
	}

	$user = wp_get_current_user();

	if ( 'POST' === $_SERVER['REQUEST_METHOD'] ) {
		check_admin_referer( 'frogvu_app_login_' . $state );
		if ( empty( $_POST['allow'] ) ) {
			frogvu_app_redirect_to_app( array( 'error' => 'denied', 'state' => $state ) );
		}
		$code = wp_generate_password( 40, false, false );
		set_transient( 'frogvu_app_code_' . hash( 'sha256', $code ), array(
			'user'      => $user->ID,
			'challenge' => $challenge,
		), 5 * MINUTE_IN_SECONDS );
		frogvu_app_redirect_to_app( array( 'code' => $code, 'state' => $state ) );
	}

	// Trang xác nhận: chặn trường hợp một app lạ tự mở link này khi trình duyệt đang đăng nhập sẵn.
	$name = esc_html( $user->display_name );
	$form = '<form method="post" style="display:flex;gap:12px;justify-content:center;margin-top:20px">'
		. wp_nonce_field( 'frogvu_app_login_' . $state, '_wpnonce', true, false )
		. '<button name="allow" value="1" style="background:#157A55;color:#fff;border:0;border-radius:12px;padding:12px 22px;font-size:16px;font-weight:700">Cho phép</button>'
		. '<button name="deny" value="1" style="background:#fff;color:#157A55;border:1px solid #157A55;border-radius:12px;padding:12px 22px;font-size:16px">Huỷ</button>'
		. '</form>';
	wp_die(
		'<div style="text-align:center;font-family:system-ui,sans-serif">'
		. '<h2 style="color:#0E3B2D">Đăng nhập ứng dụng FrogVu</h2>'
		. "<p>Cho phép ứng dụng FrogVu trên điện thoại dùng tài khoản <b>{$name}</b> để đọc, đăng bài diễn đàn và đồng bộ tiến độ học?</p>"
		. $form
		. '<p style="color:#55705F;font-size:13px;margin-top:18px">Không phải bạn mở yêu cầu này? Bấm Huỷ.</p></div>',
		'Đăng nhập ứng dụng FrogVu',
		array( 'response' => 200 )
	);
}

/**
 * App Store 4.8: khi đăng nhập từ app iOS chỉ dùng tài khoản FrogVu (email/mật khẩu),
 * ẩn nút Google/X của Loginizer/Nextend trên wp-login.php.
 */
add_action( 'login_head', function () {
	$to = isset( $_REQUEST['redirect_to'] ) ? rawurldecode( wp_unslash( $_REQUEST['redirect_to'] ) ) : '';
	if ( false === strpos( $to, 'frogvu_app_login' ) || false === strpos( $to, 'platform=ios' ) ) { return; }
	echo '<style id="frogvu-app-ios">#loginform [class*="social"],#registerform [class*="social"],.login [class*="lz-social"],.login [class*="nsl-container"],.login .loginizer-social,.login [class*="social-login"]{display:none!important}</style>';
} );

function frogvu_app_redirect_to_app( $args ) {
	// wp_safe_redirect chặn scheme frogvu://, nên tự gửi header.
	header( 'Location: ' . FROGVU_APP_SCHEME . '?' . http_build_query( $args ), true, 302 );
	exit;
}

function frogvu_app_b64url( $bin ) {
	return rtrim( strtr( base64_encode( $bin ), '+/', '-_' ), '=' );
}

/** Token app: lưu băm SHA-256 trong user meta, không lưu bản gốc. */
function frogvu_app_issue_token( $user_id, $device ) {
	$token  = wp_generate_password( 48, false, false );
	$tokens = (array) get_user_meta( $user_id, FROGVU_APP_TOKEN_META, true );
	$tokens = array_filter( $tokens, 'is_array' );
	$tokens[ hash( 'sha256', $token ) ] = array(
		'device'  => substr( sanitize_text_field( $device ), 0, 60 ),
		'created' => time(),
		'used'    => time(),
	);
	// Giữ tối đa N thiết bị, bỏ token cũ nhất.
	uasort( $tokens, function ( $a, $b ) { return $b['used'] - $a['used']; } );
	$tokens = array_slice( $tokens, 0, FROGVU_APP_MAX_TOKENS, true );
	update_user_meta( $user_id, FROGVU_APP_TOKEN_META, $tokens );
	return $token;
}

function frogvu_app_request_token() {
	$h = '';
	if ( ! empty( $_SERVER['HTTP_X_FROGVU_TOKEN'] ) ) {
		$h = $_SERVER['HTTP_X_FROGVU_TOKEN']; // LiteSpeed/CGI hay bỏ header Authorization.
	} elseif ( ! empty( $_SERVER['HTTP_AUTHORIZATION'] ) && 0 === stripos( $_SERVER['HTTP_AUTHORIZATION'], 'Bearer ' ) ) {
		$h = substr( $_SERVER['HTTP_AUTHORIZATION'], 7 );
	}
	$h = trim( wp_unslash( $h ) );
	return preg_match( '/^[A-Za-z0-9]{48}$/', $h ) ? $h : '';
}

/** Xác định người dùng từ token, chỉ cho các route của app. */
add_filter( 'determine_current_user', function ( $user_id ) {
	if ( $user_id ) { return $user_id; }
	$uri = isset( $_SERVER['REQUEST_URI'] ) ? wp_unslash( $_SERVER['REQUEST_URI'] ) : '';
	if ( false === strpos( $uri, FROGVU_APP_NS ) ) { return $user_id; }
	$token = frogvu_app_request_token();
	if ( ! $token ) { return $user_id; }
	$hash  = hash( 'sha256', $token );
	$users = get_users( array(
		'meta_key'     => FROGVU_APP_TOKEN_META,
		'meta_compare' => 'LIKE',
		'meta_value'   => $hash,
		'number'       => 1,
		'fields'       => 'ID',
	) );
	if ( ! $users ) { return $user_id; }
	$uid    = (int) $users[0];
	$tokens = (array) get_user_meta( $uid, FROGVU_APP_TOKEN_META, true );
	if ( ! isset( $tokens[ $hash ] ) ) { return $user_id; }
	if ( time() - (int) $tokens[ $hash ]['used'] > HOUR_IN_SECONDS ) {
		$tokens[ $hash ]['used'] = time();
		update_user_meta( $uid, FROGVU_APP_TOKEN_META, $tokens );
	}
	return $uid;
}, 30 );

/* -------------------------------------------------------------------------
 * 2. Routes
 * ---------------------------------------------------------------------- */

add_action( 'rest_api_init', function () {
	$ns     = FROGVU_APP_NS;
	$public = '__return_true';
	$authed = function () {
		return is_user_logged_in() ? true : new WP_Error( 'frogvu_login_required', 'Bạn cần đăng nhập.', array( 'status' => 401 ) );
	};

	register_rest_route( $ns, '/auth/token', array(
		array( 'methods' => 'POST', 'callback' => 'frogvu_app_exchange_code', 'permission_callback' => $public ),
		array( 'methods' => 'DELETE', 'callback' => 'frogvu_app_revoke_token', 'permission_callback' => $authed ),
	) );
	register_rest_route( $ns, '/me', array(
		array( 'methods' => 'GET', 'callback' => 'frogvu_app_me', 'permission_callback' => $authed ),
		array( 'methods' => 'DELETE', 'callback' => 'frogvu_app_delete_account', 'permission_callback' => $authed ),
	) );
	register_rest_route( $ns, '/report', array( 'methods' => 'POST', 'callback' => 'frogvu_app_report', 'permission_callback' => $authed ) );
	register_rest_route( $ns, '/referral/claim', array( 'methods' => 'POST', 'callback' => 'frogvu_app_referral_claim', 'permission_callback' => $authed ) );
	register_rest_route( $ns, '/game/score', array( 'methods' => 'POST', 'callback' => 'frogvu_app_game_score', 'permission_callback' => $authed ) );
	register_rest_route( $ns, '/leaderboard', array( 'methods' => 'GET', 'callback' => 'frogvu_app_leaderboard', 'permission_callback' => $public ) );
	register_rest_route( $ns, '/me/sync', array(
		array( 'methods' => 'GET', 'callback' => 'frogvu_app_sync_get', 'permission_callback' => $authed ),
		array( 'methods' => 'PUT', 'callback' => 'frogvu_app_sync_put', 'permission_callback' => $authed ),
		array( 'methods' => 'DELETE', 'callback' => 'frogvu_app_sync_delete', 'permission_callback' => $authed ),
	) );
	register_rest_route( $ns, '/calendar', array( 'methods' => 'GET', 'callback' => 'frogvu_app_calendar', 'permission_callback' => $public ) );

	register_rest_route( $ns, '/forums', array( 'methods' => 'GET', 'callback' => 'frogvu_app_forums', 'permission_callback' => $public ) );
	register_rest_route( $ns, '/topics', array(
		array( 'methods' => 'GET', 'callback' => 'frogvu_app_topics', 'permission_callback' => $public ),
		array( 'methods' => 'POST', 'callback' => 'frogvu_app_new_topic', 'permission_callback' => $authed ),
	) );
	register_rest_route( $ns, '/topics/(?P<id>\d+)', array( 'methods' => 'GET', 'callback' => 'frogvu_app_topic', 'permission_callback' => $public ) );
	register_rest_route( $ns, '/topics/(?P<id>\d+)/replies', array(
		array( 'methods' => 'GET', 'callback' => 'frogvu_app_replies', 'permission_callback' => $public ),
		array( 'methods' => 'POST', 'callback' => 'frogvu_app_new_reply', 'permission_callback' => $authed ),
	) );
} );

/* ---- Auth ---------------------------------------------------------------- */

function frogvu_app_exchange_code( WP_REST_Request $r ) {
	$code     = (string) $r->get_param( 'code' );
	$verifier = (string) $r->get_param( 'verifier' );
	$key      = 'frogvu_app_code_' . hash( 'sha256', $code );
	$data     = get_transient( $key );
	delete_transient( $key ); // Mã dùng một lần.
	if ( ! $data || strlen( $verifier ) < 43 || ! hash_equals( $data['challenge'], frogvu_app_b64url( hash( 'sha256', $verifier, true ) ) ) ) {
		return new WP_Error( 'frogvu_bad_code', 'Mã đăng nhập không hợp lệ hoặc đã hết hạn.', array( 'status' => 400 ) );
	}
	$token = frogvu_app_issue_token( (int) $data['user'], (string) $r->get_param( 'device' ) );
	return array( 'token' => $token, 'user' => frogvu_app_user( (int) $data['user'] ) );
}

function frogvu_app_revoke_token() {
	$uid    = get_current_user_id();
	$tokens = (array) get_user_meta( $uid, FROGVU_APP_TOKEN_META, true );
	unset( $tokens[ hash( 'sha256', frogvu_app_request_token() ) ] );
	update_user_meta( $uid, FROGVU_APP_TOKEN_META, $tokens );
	return array( 'ok' => true );
}

function frogvu_app_user( $uid ) {
	$u = get_userdata( $uid );
	if ( ! $u ) { return null; }
	return array(
		'id'      => $u->ID,
		'name'    => $u->display_name,
		'avatar'  => get_avatar_url( $u->ID, array( 'size' => 96 ) ),
		'profile' => function_exists( 'bbp_get_user_profile_url' ) ? bbp_get_user_profile_url( $u->ID ) : get_author_posts_url( $u->ID ),
	);
}

function frogvu_app_me() {
	$uid = get_current_user_id();
	$me  = frogvu_app_user( $uid );
	$me['can_post'] = current_user_can( 'publish_topics' );
	$me['can_reply'] = current_user_can( 'publish_replies' );
	$me['points']    = frogvu_app_points( $uid );
	$me['ref_code']  = frogvu_app_ref_code( $uid );
	$me['ref_count'] = (int) get_user_meta( $uid, '_frogvu_ref_count', true );
	$me['referred']  = (bool) get_user_meta( $uid, '_frogvu_referred_by', true );
	$me['can_claim'] = frogvu_app_can_claim( $uid );
	$me['rank_points'] = (int) get_user_meta( $uid, '_frogvu_rank_points', true );
	return $me;
}

/* ---- Sync (tiến độ học + nhật ký) -------------------------------------- */

function frogvu_app_sync_get() {
	$v = get_user_meta( get_current_user_id(), FROGVU_APP_SYNC_META, true );
	return is_array( $v ) ? $v : array( 'learn' => null, 'journal' => null, 'updated' => 0 );
}

function frogvu_app_sync_put( WP_REST_Request $r ) {
	$body = $r->get_json_params();
	if ( ! is_array( $body ) ) {
		return new WP_Error( 'frogvu_bad_sync', 'Dữ liệu không hợp lệ.', array( 'status' => 400 ) );
	}
	$data = array(
		'learn'   => isset( $body['learn'] ) && is_array( $body['learn'] ) ? $body['learn'] : null,
		'journal' => isset( $body['journal'] ) && is_array( $body['journal'] ) ? $body['journal'] : null,
		'game'    => isset( $body['game'] ) && is_array( $body['game'] ) ? $body['game'] : null,
		'updated' => time(),
	);
	if ( strlen( wp_json_encode( $data ) ) > FROGVU_APP_SYNC_MAX_BYTES ) {
		return new WP_Error( 'frogvu_sync_too_big', 'Dữ liệu đồng bộ quá lớn.', array( 'status' => 413 ) );
	}
	update_user_meta( get_current_user_id(), FROGVU_APP_SYNC_META, $data );
	return $data;
}

function frogvu_app_sync_delete() {
	delete_user_meta( get_current_user_id(), FROGVU_APP_SYNC_META );
	return array( 'ok' => true );
}

/* ---- Lịch kinh tế: lấy 1 lần / 30 phút cho mọi người dùng ------------- */

function frogvu_app_calendar() {
	$cached = get_transient( 'frogvu_app_calendar' );
	if ( false === $cached ) {
		$res = wp_remote_get( 'https://nfs.faireconomy.media/ff_calendar_thisweek.json', array( 'timeout' => 10 ) );
		$rows = is_wp_error( $res ) ? null : json_decode( wp_remote_retrieve_body( $res ), true );
		if ( is_array( $rows ) && $rows ) {
			$cached = array();
			foreach ( $rows as $e ) {
				$cached[] = array(
					'title'    => sanitize_text_field( $e['title'] ?? '' ),
					'country'  => sanitize_text_field( $e['country'] ?? '' ),
					'date'     => sanitize_text_field( $e['date'] ?? '' ),
					'impact'   => sanitize_text_field( $e['impact'] ?? '' ),
					'forecast' => sanitize_text_field( $e['forecast'] ?? '' ),
					'previous' => sanitize_text_field( $e['previous'] ?? '' ),
				);
			}
			set_transient( 'frogvu_app_calendar', $cached, 30 * MINUTE_IN_SECONDS );
			update_option( 'frogvu_app_calendar_last', $cached, false ); // Bản dự phòng khi nguồn lỗi.
		} else {
			$cached = get_option( 'frogvu_app_calendar_last', array() );
		}
	}
	$resp = new WP_REST_Response( $cached );
	$resp->header( 'Cache-Control', 'public, max-age=600' );
	return $resp;
}

/* ---- Diễn đàn bbPress -------------------------------------------------- */

function frogvu_app_need_bbp() {
	return function_exists( 'bbp_get_topic_post_type' ) ? null : new WP_Error( 'frogvu_no_bbpress', 'Diễn đàn chưa bật.', array( 'status' => 503 ) );
}

/** HTML bài viết -> văn bản thuần, giữ xuống dòng. */
function frogvu_app_text( $html ) {
	$html = preg_replace( '#<br\s*/?>|</p>|</div>|</li>|</blockquote>#i', "\n", $html );
	$text = html_entity_decode( wp_strip_all_tags( $html ), ENT_QUOTES, 'UTF-8' );
	return trim( preg_replace( "/\n{3,}/", "\n\n", $text ) );
}

/** Thời gian ISO 8601 UTC từ chuỗi MySQL theo GMT. */
function frogvu_app_iso( $gmt_mysql ) {
	$ts = strtotime( $gmt_mysql . ' UTC' );
	return $ts ? gmdate( 'Y-m-d\TH:i:s\Z', $ts ) : null;
}

function frogvu_app_author( $post ) {
	$uid = (int) $post->post_author;
	if ( $uid ) {
		$u = get_userdata( $uid );
		return array(
			'id'     => $uid,
			'name'   => $u ? $u->display_name : 'Thành viên',
			'avatar' => get_avatar_url( $uid, array( 'size' => 64 ) ),
		);
	}
	return array( 'id' => 0, 'name' => get_post_meta( $post->ID, '_bbp_anonymous_name', true ) ?: 'Khách', 'avatar' => get_avatar_url( 0, array( 'size' => 64 ) ) );
}

function frogvu_app_forums() {
	if ( $e = frogvu_app_need_bbp() ) { return $e; }
	$posts = get_posts( array(
		'post_type'      => bbp_get_forum_post_type(),
		'post_status'    => bbp_get_public_status_id(),
		'posts_per_page' => 100,
		'orderby'        => array( 'menu_order' => 'ASC', 'title' => 'ASC' ),
	) );
	$out = array();
	foreach ( $posts as $f ) {
		$out[] = array(
			'id'          => $f->ID,
			'parent'      => (int) $f->post_parent,
			'title'       => html_entity_decode( get_the_title( $f ), ENT_QUOTES, 'UTF-8' ),
			'description' => frogvu_app_text( $f->post_content ),
			'topics'      => (int) bbp_get_forum_topic_count( $f->ID, true, true ),
			'replies'     => (int) bbp_get_forum_reply_count( $f->ID, true, true ),
			'is_category' => bbp_is_forum_category( $f->ID ),
			'closed'      => bbp_is_forum_closed( $f->ID ),
			'last_active' => ( $la = (string) get_post_meta( $f->ID, '_bbp_last_active_time', true ) ) ? frogvu_app_iso( get_gmt_from_date( $la ) ) : null,
			'link'        => get_permalink( $f ),
		);
	}
	return $out;
}

function frogvu_app_topic_row( $t, $with_content = false ) {
	$row = array(
		'id'          => $t->ID,
		'forum_id'    => (int) bbp_get_topic_forum_id( $t->ID ),
		'forum'       => html_entity_decode( bbp_get_forum_title( bbp_get_topic_forum_id( $t->ID ) ), ENT_QUOTES, 'UTF-8' ),
		'title'       => html_entity_decode( get_the_title( $t ), ENT_QUOTES, 'UTF-8' ),
		'author'      => frogvu_app_author( $t ),
		'date'        => frogvu_app_iso( $t->post_date_gmt ),
		'replies'     => (int) bbp_get_topic_reply_count( $t->ID, true ),
		// _bbp_last_active_time lưu theo giờ site -> đổi sang GMT.
		'last_active' => frogvu_app_iso( get_gmt_from_date( (string) get_post_meta( $t->ID, '_bbp_last_active_time', true ) ?: $t->post_date ) ),
		'sticky'      => bbp_is_topic_sticky( $t->ID ),
		'closed'      => bbp_is_topic_closed( $t->ID ),
		'link'        => get_permalink( $t ),
	);
	if ( $with_content ) {
		$row['content'] = frogvu_app_text( apply_filters( 'bbp_get_topic_content', $t->post_content, $t->ID ) );
	} else {
		$row['excerpt'] = wp_html_excerpt( frogvu_app_text( $t->post_content ), 140, '…' );
	}
	return $row;
}

/** Chỉ đọc chủ đề thuộc diễn đàn công khai. */
function frogvu_app_topic_visible( $t ) {
	return $t && bbp_get_topic_post_type() === $t->post_type
		&& in_array( $t->post_status, array( bbp_get_public_status_id(), bbp_get_closed_status_id() ), true )
		&& bbp_is_forum_public( bbp_get_topic_forum_id( $t->ID ) );
}

function frogvu_app_topics( WP_REST_Request $r ) {
	if ( $e = frogvu_app_need_bbp() ) { return $e; }
	$forum = absint( $r->get_param( 'forum' ) );
	$page  = max( 1, absint( $r->get_param( 'page' ) ) );
	$args  = array(
		'post_type'      => bbp_get_topic_post_type(),
		'post_status'    => array( bbp_get_public_status_id(), bbp_get_closed_status_id() ),
		'posts_per_page' => 20,
		'paged'          => $page,
		'meta_key'       => '_bbp_last_active_time',
		'orderby'        => 'meta_value',
		'order'          => 'DESC',
	);
	if ( $forum ) {
		if ( ! bbp_is_forum_public( $forum ) ) {
			return new WP_Error( 'frogvu_forum_private', 'Diễn đàn không công khai.', array( 'status' => 403 ) );
		}
		$args['post_parent'] = $forum;
	}
	$q   = new WP_Query( $args );
	$out = array();
	foreach ( $q->posts as $t ) {
		if ( frogvu_app_topic_visible( $t ) ) { $out[] = frogvu_app_topic_row( $t ); }
	}
	return array( 'items' => $out, 'page' => $page, 'pages' => (int) $q->max_num_pages );
}

function frogvu_app_topic( WP_REST_Request $r ) {
	if ( $e = frogvu_app_need_bbp() ) { return $e; }
	$t = get_post( absint( $r['id'] ) );
	if ( ! frogvu_app_topic_visible( $t ) ) {
		return new WP_Error( 'frogvu_not_found', 'Không tìm thấy chủ đề.', array( 'status' => 404 ) );
	}
	return frogvu_app_topic_row( $t, true );
}

function frogvu_app_replies( WP_REST_Request $r ) {
	if ( $e = frogvu_app_need_bbp() ) { return $e; }
	$t = get_post( absint( $r['id'] ) );
	if ( ! frogvu_app_topic_visible( $t ) ) {
		return new WP_Error( 'frogvu_not_found', 'Không tìm thấy chủ đề.', array( 'status' => 404 ) );
	}
	$page  = max( 1, absint( $r->get_param( 'page' ) ) );
	$after = absint( $r->get_param( 'after' ) ); // chỉ lấy trả lời mới hơn ID này (làm mới kiểu chat)
	$args  = array(
		'post_type'      => bbp_get_reply_post_type(),
		'post_status'    => bbp_get_public_status_id(),
		'post_parent'    => $t->ID,
		'posts_per_page' => 50,
		'paged'          => $page,
		'orderby'        => 'date',
		'order'          => 'ASC',
	);
	if ( $after ) {
		$args['date_query'] = array( array( 'after' => get_post_field( 'post_date', $after ), 'inclusive' => false ) );
		$args['paged']      = 1;
	}
	$q   = new WP_Query( $args );
	$out = array();
	foreach ( $q->posts as $p ) {
		$out[] = array(
			'id'      => $p->ID,
			'author'  => frogvu_app_author( $p ),
			'date'    => frogvu_app_iso( $p->post_date_gmt ),
			'content' => frogvu_app_text( apply_filters( 'bbp_get_reply_content', $p->post_content, $p->ID ) ),
		);
	}
	return array( 'items' => $out, 'page' => $page, 'pages' => (int) $q->max_num_pages );
}

/** Kiểm tra chống spam của bbPress; trả về trạng thái bài hoặc WP_Error. */
function frogvu_app_moderate( $title, $content ) {
	$uid  = get_current_user_id();
	$anon = array();
	if ( function_exists( 'bbp_check_for_flood' ) && ! bbp_check_for_flood( $anon, $uid ) ) {
		return new WP_Error( 'frogvu_flood', 'Bạn gửi quá nhanh, chờ vài giây rồi thử lại.', array( 'status' => 429 ) );
	}
	if ( function_exists( 'bbp_check_for_moderation' ) && ! bbp_check_for_moderation( $anon, $uid, $title, $content, true ) ) {
		return new WP_Error( 'frogvu_blocked', 'Nội dung có từ bị chặn.', array( 'status' => 400 ) );
	}
	if ( function_exists( 'bbp_check_for_moderation' ) && ! bbp_check_for_moderation( $anon, $uid, $title, $content ) ) {
		return bbp_get_pending_status_id(); // Chờ quản trị duyệt.
	}
	return bbp_get_public_status_id();
}

function frogvu_app_clean( $s, $max ) {
	$s = trim( wp_kses( (string) $s, function_exists( 'bbp_kses_allowed_tags' ) ? bbp_kses_allowed_tags() : array() ) );
	return mb_substr( $s, 0, $max );
}

function frogvu_app_new_topic( WP_REST_Request $r ) {
	if ( $e = frogvu_app_need_bbp() ) { return $e; }
	if ( ! current_user_can( 'publish_topics' ) ) {
		return new WP_Error( 'frogvu_forbidden', 'Tài khoản chưa được phép đăng chủ đề.', array( 'status' => 403 ) );
	}
	$forum   = absint( $r->get_param( 'forum' ) );
	$title   = sanitize_text_field( mb_substr( (string) $r->get_param( 'title' ), 0, 120 ) );
	$content = frogvu_app_clean( $r->get_param( 'content' ), 10000 );
	if ( ! $forum || bbp_get_forum_post_type() !== get_post_type( $forum ) || ! bbp_is_forum_public( $forum ) || bbp_is_forum_category( $forum ) ) {
		return new WP_Error( 'frogvu_bad_forum', 'Chọn một chuyên mục diễn đàn hợp lệ.', array( 'status' => 400 ) );
	}
	if ( bbp_is_forum_closed( $forum ) && ! current_user_can( 'moderate' ) ) {
		return new WP_Error( 'frogvu_forum_closed', 'Chuyên mục đang đóng.', array( 'status' => 403 ) );
	}
	if ( mb_strlen( $title ) < 5 || mb_strlen( wp_strip_all_tags( $content ) ) < 5 ) {
		return new WP_Error( 'frogvu_too_short', 'Tiêu đề và nội dung cần ít nhất 5 ký tự.', array( 'status' => 400 ) );
	}
	$status = frogvu_app_moderate( $title, $content );
	if ( is_wp_error( $status ) ) { return $status; }

	$uid = get_current_user_id();
	$id  = bbp_insert_topic(
		array( 'post_parent' => $forum, 'post_status' => $status, 'post_author' => $uid, 'post_title' => $title, 'post_content' => $content ),
		array( 'forum_id' => $forum )
	);
	if ( ! $id || is_wp_error( $id ) ) {
		return new WP_Error( 'frogvu_insert_failed', 'Không đăng được chủ đề.', array( 'status' => 500 ) );
	}
	// Để bbPress cập nhật số đếm, thời gian hoạt động, thông báo theo dõi.
	do_action( 'bbp_new_topic', $id, $forum, array(), $uid );
	do_action( 'bbp_new_topic_post_extras', $id );
	$resp = frogvu_app_topic_row( get_post( $id ), true );
	$resp['pending'] = bbp_get_pending_status_id() === $status;
	return $resp;
}

function frogvu_app_new_reply( WP_REST_Request $r ) {
	if ( $e = frogvu_app_need_bbp() ) { return $e; }
	if ( ! current_user_can( 'publish_replies' ) ) {
		return new WP_Error( 'frogvu_forbidden', 'Tài khoản chưa được phép trả lời.', array( 'status' => 403 ) );
	}
	$t = get_post( absint( $r['id'] ) );
	if ( ! frogvu_app_topic_visible( $t ) ) {
		return new WP_Error( 'frogvu_not_found', 'Không tìm thấy chủ đề.', array( 'status' => 404 ) );
	}
	if ( bbp_is_topic_closed( $t->ID ) && ! current_user_can( 'moderate' ) ) {
		return new WP_Error( 'frogvu_topic_closed', 'Chủ đề đã đóng.', array( 'status' => 403 ) );
	}
	$content = frogvu_app_clean( $r->get_param( 'content' ), 10000 );
	if ( mb_strlen( wp_strip_all_tags( $content ) ) < 1 ) {
		return new WP_Error( 'frogvu_empty', 'Nội dung trống.', array( 'status' => 400 ) );
	}
	$status = frogvu_app_moderate( '', $content );
	if ( is_wp_error( $status ) ) { return $status; }

	$uid   = get_current_user_id();
	$forum = bbp_get_topic_forum_id( $t->ID );
	$id    = bbp_insert_reply(
		array( 'post_parent' => $t->ID, 'post_status' => $status, 'post_author' => $uid, 'post_title' => 'Trả lời: ' . $t->post_title, 'post_content' => $content ),
		array( 'forum_id' => $forum, 'topic_id' => $t->ID )
	);
	if ( ! $id || is_wp_error( $id ) ) {
		return new WP_Error( 'frogvu_insert_failed', 'Không gửi được trả lời.', array( 'status' => 500 ) );
	}
	do_action( 'bbp_new_reply', $id, $t->ID, $forum, array(), $uid, false, 0 );
	do_action( 'bbp_new_reply_post_extras', $id );
	$p = get_post( $id );
	return array(
		'id'      => $id,
		'author'  => frogvu_app_author( $p ),
		'date'    => frogvu_app_iso( $p->post_date_gmt ),
		'content' => frogvu_app_text( $p->post_content ),
		'pending' => bbp_get_pending_status_id() === $status,
	);
}

/* ---- Báo cáo nội dung (App Store 1.2 / Google Play UGC) ------------------ */

define( 'FROGVU_APP_REPORT_HIDE_AT', 3 ); // số người báo cáo khác nhau thì tự ẩn chờ duyệt

function frogvu_app_report( WP_REST_Request $r ) {
	if ( $e = frogvu_app_need_bbp() ) { return $e; }
	$id     = absint( $r->get_param( 'id' ) );
	$reason = sanitize_text_field( mb_substr( (string) $r->get_param( 'reason' ), 0, 300 ) );
	$post   = get_post( $id );
	if ( ! $post || ! in_array( $post->post_type, array( bbp_get_topic_post_type(), bbp_get_reply_post_type() ), true ) ) {
		return new WP_Error( 'frogvu_not_found', 'Không tìm thấy nội dung.', array( 'status' => 404 ) );
	}
	$uid     = get_current_user_id();
	$reports = (array) get_post_meta( $id, '_frogvu_reports', true );
	$reports = array_filter( $reports, 'is_array' );
	if ( ! isset( $reports[ $uid ] ) ) {
		$reports[ $uid ] = array( 'reason' => $reason, 'time' => time() );
		update_post_meta( $id, '_frogvu_reports', $reports );

		$hidden = false;
		if ( count( $reports ) >= FROGVU_APP_REPORT_HIDE_AT ) {
			if ( bbp_get_topic_post_type() === $post->post_type && function_exists( 'bbp_unapprove_topic' ) ) {
				$hidden = (bool) bbp_unapprove_topic( $id );
			} elseif ( function_exists( 'bbp_unapprove_reply' ) ) {
				$hidden = (bool) bbp_unapprove_reply( $id );
			}
		}
		$reporter = wp_get_current_user();
		wp_mail(
			get_option( 'admin_email' ),
			'[FrogVu] Báo cáo nội dung diễn đàn #' . $id,
			"Người báo cáo: {$reporter->display_name} (#{$uid})\n"
			. 'Lý do: ' . ( $reason ?: '(không ghi)' ) . "\n"
			. 'Nội dung: ' . get_permalink( $id ) . "\n"
			. 'Tổng số người báo cáo: ' . count( $reports ) . ( $hidden ? ' — đã tự ẩn, chờ duyệt.' : '' ) . "\n"
			. 'Xử lý: ' . admin_url( 'post.php?post=' . $id . '&action=edit' ) . "\n\n"
			. 'Cam kết với Apple/Google: xem và xử lý báo cáo trong vòng 24 giờ.'
		);
	}
	return array( 'ok' => true );
}

/* ---- Xoá tài khoản ngay trong app (App Store 5.1.1(v)) ------------------ */

function frogvu_app_delete_account( WP_REST_Request $r ) {
	if ( 'XOA' !== (string) $r->get_param( 'confirm' ) ) {
		return new WP_Error( 'frogvu_confirm', 'Thiếu xác nhận xoá tài khoản.', array( 'status' => 400 ) );
	}
	$uid = get_current_user_id();
	if ( user_can( $uid, 'manage_options' ) || user_can( $uid, 'keep_gate' ) ) {
		return new WP_Error( 'frogvu_admin', 'Tài khoản quản trị không xoá được từ app.', array( 'status' => 403 ) );
	}
	global $wpdb;
	// Giữ mạch thảo luận: bài diễn đàn chuyển thành ẩn danh "Thành viên đã xoá".
	if ( function_exists( 'bbp_get_topic_post_type' ) ) {
		$ids = get_posts( array(
			'post_type'      => array( bbp_get_topic_post_type(), bbp_get_reply_post_type() ),
			'post_status'    => 'any',
			'author'         => $uid,
			'posts_per_page' => -1,
			'fields'         => 'ids',
		) );
		foreach ( $ids as $pid ) {
			$wpdb->update( $wpdb->posts, array( 'post_author' => 0 ), array( 'ID' => $pid ) );
			update_post_meta( $pid, '_bbp_anonymous_name', 'Thành viên đã xoá' );
			clean_post_cache( $pid );
		}
	}
	require_once ABSPATH . 'wp-admin/includes/user.php';
	wp_delete_user( $uid ); // xoá luôn user meta: token app, dữ liệu đồng bộ
	return array( 'ok' => true );
}

/* ---- Mời bạn bè nhận điểm ------------------------------------------------
 * Mỗi thành viên có mã mời 6 ký tự. Bạn mới (tài khoản ≤ 7 ngày, chưa từng nhập mã)
 * nhập mã trong app hoặc mở frogvu.com/?ref=MA rồi đăng ký: người mời +100, người được mời +50.
 * Điểm là điểm ảo trong cộng đồng, không quy đổi tiền.
 */
define( 'FROGVU_REF_BONUS_INVITER', 100 );
define( 'FROGVU_REF_BONUS_INVITEE', 50 );
define( 'FROGVU_REF_MAX', 50 );           // tối đa số người mỗi tài khoản được thưởng
define( 'FROGVU_REF_WINDOW_DAYS', 7 );

function frogvu_app_points( $uid ) {
	return (int) get_user_meta( $uid, '_frogvu_points', true );
}

function frogvu_app_add_points( $uid, $pts, $why ) {
	update_user_meta( $uid, '_frogvu_points', frogvu_app_points( $uid ) + (int) $pts );
	// Nếu GamiPress đã có loại điểm "exp" thì cộng luôn vào đó (Học viện FrogVu).
	$type = apply_filters( 'frogvu_app_gamipress_points_type', 'exp' );
	if ( function_exists( 'gamipress_award_points_to_user' ) && function_exists( 'gamipress_get_points_types_slugs' ) && in_array( $type, (array) gamipress_get_points_types_slugs(), true ) ) {
		gamipress_award_points_to_user( $uid, (int) $pts, $type, array( 'reason' => $why ) );
	}
}

function frogvu_app_ref_code( $uid ) {
	$code = get_user_meta( $uid, '_frogvu_ref_code', true );
	if ( $code ) { return $code; }
	$alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
	for ( $try = 0; $try < 20; $try++ ) {
		$code = '';
		for ( $k = 0; $k < 6; $k++ ) { $code .= $alphabet[ random_int( 0, strlen( $alphabet ) - 1 ) ]; }
		if ( ! frogvu_app_user_by_code( $code ) ) {
			update_user_meta( $uid, '_frogvu_ref_code', $code );
			return $code;
		}
	}
	return '';
}

function frogvu_app_user_by_code( $code ) {
	$code = strtoupper( preg_replace( '/[^A-Za-z0-9]/', '', (string) $code ) );
	if ( strlen( $code ) !== 6 ) { return 0; }
	$ids = get_users( array( 'meta_key' => '_frogvu_ref_code', 'meta_value' => $code, 'number' => 1, 'fields' => 'ID' ) );
	return $ids ? (int) $ids[0] : 0;
}

function frogvu_app_can_claim( $uid ) {
	if ( get_user_meta( $uid, '_frogvu_referred_by', true ) ) { return false; }
	$u = get_userdata( $uid );
	return $u && ( time() - strtotime( $u->user_registered . ' UTC' ) ) <= FROGVU_REF_WINDOW_DAYS * DAY_IN_SECONDS;
}

/** Trả về WP_Error hoặc mảng kết quả. */
function frogvu_app_do_claim( $uid, $code ) {
	if ( get_user_meta( $uid, '_frogvu_referred_by', true ) ) {
		return new WP_Error( 'frogvu_ref_used', 'Tài khoản đã nhập mã mời trước đó.', array( 'status' => 400 ) );
	}
	if ( ! frogvu_app_can_claim( $uid ) ) {
		return new WP_Error( 'frogvu_ref_late', 'Mã mời chỉ dùng cho tài khoản mới trong ' . FROGVU_REF_WINDOW_DAYS . ' ngày đầu.', array( 'status' => 400 ) );
	}
	$inviter = frogvu_app_user_by_code( $code );
	if ( ! $inviter ) {
		return new WP_Error( 'frogvu_ref_bad', 'Mã mời không đúng.', array( 'status' => 404 ) );
	}
	if ( $inviter === (int) $uid ) {
		return new WP_Error( 'frogvu_ref_self', 'Không dùng được mã của chính bạn.', array( 'status' => 400 ) );
	}
	update_user_meta( $uid, '_frogvu_referred_by', $inviter );
	frogvu_app_add_points( $uid, FROGVU_REF_BONUS_INVITEE, 'Nhập mã mời' );
	$count = (int) get_user_meta( $inviter, '_frogvu_ref_count', true ) + 1;
	update_user_meta( $inviter, '_frogvu_ref_count', $count );
	if ( $count <= FROGVU_REF_MAX ) {
		frogvu_app_add_points( $inviter, FROGVU_REF_BONUS_INVITER, 'Mời bạn tham gia' );
	}
	return array( 'ok' => true, 'points' => frogvu_app_points( $uid ), 'bonus' => FROGVU_REF_BONUS_INVITEE );
}

function frogvu_app_referral_claim( WP_REST_Request $r ) {
	return frogvu_app_do_claim( get_current_user_id(), (string) $r->get_param( 'code' ) );
}

// Link mời trên web: frogvu.com/?ref=MA -> nhớ 30 ngày, tự áp dụng khi đăng ký.
add_action( 'init', function () {
	if ( empty( $_GET['ref'] ) ) { return; }
	$code = strtoupper( preg_replace( '/[^A-Za-z0-9]/', '', wp_unslash( $_GET['ref'] ) ) );
	if ( strlen( $code ) === 6 && ! headers_sent() ) {
		setcookie( 'frogvu_ref', $code, time() + 30 * DAY_IN_SECONDS, COOKIEPATH ?: '/', COOKIE_DOMAIN, is_ssl(), true );
	}
} );
add_action( 'user_register', function ( $uid ) {
	if ( empty( $_COOKIE['frogvu_ref'] ) ) { return; }
	frogvu_app_do_claim( $uid, wp_unslash( $_COOKIE['frogvu_ref'] ) );
}, 20 );

/* ---- Đấu Trường Đầm Lầy: điểm hạng + bảng xếp hạng ---------------------- */

function frogvu_app_game_score( WP_REST_Request $r ) {
	$uid  = get_current_user_id();
	$old  = (int) get_user_meta( $uid, '_frogvu_rank_points', true );
	$new  = max( 0, (int) $r->get_param( 'rank_points' ) );
	$last = (int) get_user_meta( $uid, '_frogvu_rank_updated', true );
	if ( time() - $last < 20 ) {
		return new WP_Error( 'frogvu_slow_down', 'Gửi điểm quá nhanh.', array( 'status' => 429 ) );
	}
	// Chặn nhảy điểm bất thường: mỗi lần gửi tăng tối đa 300 điểm hạng.
	$new = min( $new, $old + 300 );
	update_user_meta( $uid, '_frogvu_rank_points', $new );
	update_user_meta( $uid, '_frogvu_rank_updated', time() );
	delete_transient( 'frogvu_app_leaderboard' );
	return array( 'rank_points' => $new );
}

function frogvu_app_leaderboard() {
	$rows = get_transient( 'frogvu_app_leaderboard' );
	if ( false === $rows ) {
		$users = get_users( array(
			'meta_key' => '_frogvu_rank_points',
			'orderby'  => 'meta_value_num',
			'order'    => 'DESC',
			'number'   => 20,
		) );
		$rows = array();
		foreach ( $users as $u ) {
			$pts = (int) get_user_meta( $u->ID, '_frogvu_rank_points', true );
			if ( $pts <= 0 ) { continue; }
			$rows[] = array( 'id' => $u->ID, 'name' => $u->display_name, 'avatar' => get_avatar_url( $u->ID, array( 'size' => 64 ) ), 'rank_points' => $pts );
		}
		set_transient( 'frogvu_app_leaderboard', $rows, 5 * MINUTE_IN_SECONDS );
	}
	return $rows;
}
