<?php
/**
 * Plugin Name: FrogVu App API
 * Description: Học viện FrogVu 100 cấp (shortcode [frogvu_hoc_vien]) + REST API cho app FrogVu (iOS/Android): diễn đàn bbPress (đọc, đăng chủ đề, trả lời), đăng nhập app bằng tài khoản frogvu.com (kể cả Google/X qua Loginizer), đồng bộ tiến độ học + nhật ký, lịch kinh tế có bộ nhớ đệm.
 * Version: 1.3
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
	register_rest_route( $ns, '/me/academy', array(
		array( 'methods' => 'GET', 'callback' => 'frogvu_app_academy_get', 'permission_callback' => $authed ),
		array( 'methods' => 'PUT', 'callback' => 'frogvu_app_academy_put', 'permission_callback' => $authed ),
	) );
	register_rest_route( $ns, '/academy/leaderboard', array( 'methods' => 'GET', 'callback' => 'frogvu_app_academy_leaderboard', 'permission_callback' => $public ) );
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

/* ---- Học viện FrogVu: 100 cấp bài tập ------------------------------------
 * Tiến độ lưu ở user meta _frogvu_academy (dùng chung app + web).
 * Cấp công khai (_frogvu_academy_level) cho bảng xếp hạng.
 */

function frogvu_app_academy_clean( $raw ) {
	$levels = array();
	if ( is_array( $raw ) && isset( $raw['levels'] ) && is_array( $raw['levels'] ) ) {
		foreach ( $raw['levels'] as $k => $v ) {
			$lv = (int) $k;
			if ( $lv < 1 || $lv > 100 || ! is_array( $v ) ) { continue; }
			$levels[ (string) $lv ] = array(
				'stars' => max( 0, min( 3, (int) ( $v['stars'] ?? 0 ) ) ),
				'best'  => max( 0, min( 8, (int) ( $v['best'] ?? 0 ) ) ),
			);
		}
	}
	return array(
		'levels'  => $levels,
		'xp'      => max( 0, min( 100000, (int) ( $raw['xp'] ?? 0 ) ) ),
		'updated' => (int) ( $raw['updated'] ?? 0 ),
	);
}

function frogvu_app_academy_level( $data ) {
	$lv = 0;
	while ( $lv < 100 && ! empty( $data['levels'][ (string) ( $lv + 1 ) ]['stars'] ) ) { $lv++; }
	return $lv;
}

function frogvu_app_academy_get() {
	$v = get_user_meta( get_current_user_id(), '_frogvu_academy', true );
	return array( 'academy' => is_array( $v ) ? $v : null );
}

function frogvu_app_academy_put( WP_REST_Request $r ) {
	$uid  = get_current_user_id();
	$body = $r->get_json_params();
	$new  = frogvu_app_academy_clean( $body['academy'] ?? null );
	$old  = get_user_meta( $uid, '_frogvu_academy', true );
	$old  = is_array( $old ) ? $old : array( 'levels' => array(), 'xp' => 0 );
	// Gộp: mỗi cấp giữ kết quả tốt hơn; không cho nhảy quá 15 cấp mỗi lần gửi.
	$merged = $old;
	$prev_lv = frogvu_app_academy_level( $old );
	foreach ( $new['levels'] as $k => $v ) {
		if ( (int) $k > $prev_lv + 15 ) { continue; }
		$o = $merged['levels'][ $k ] ?? array( 'stars' => 0, 'best' => 0 );
		$merged['levels'][ $k ] = array( 'stars' => max( $o['stars'], $v['stars'] ), 'best' => max( $o['best'], $v['best'] ) );
	}
	$merged['xp']      = max( (int) ( $old['xp'] ?? 0 ), min( $new['xp'], (int) ( $old['xp'] ?? 0 ) + 3000 ) );
	$merged['updated'] = time() * 1000;
	update_user_meta( $uid, '_frogvu_academy', $merged );
	$level = frogvu_app_academy_level( $merged );
	$stars = 0;
	foreach ( $merged['levels'] as $v ) { $stars += (int) $v['stars']; }
	update_user_meta( $uid, '_frogvu_academy_level', $level );
	update_user_meta( $uid, '_frogvu_academy_stars', $stars );
	delete_transient( 'frogvu_app_academy_board' );
	return array( 'academy' => $merged, 'level' => $level );
}

function frogvu_app_academy_leaderboard() {
	$rows = get_transient( 'frogvu_app_academy_board' );
	if ( false === $rows ) {
		$users = get_users( array( 'meta_key' => '_frogvu_academy_level', 'orderby' => 'meta_value_num', 'order' => 'DESC', 'number' => 20 ) );
		$rows  = array();
		foreach ( $users as $u ) {
			$lv = (int) get_user_meta( $u->ID, '_frogvu_academy_level', true );
			if ( $lv <= 0 ) { continue; }
			$rows[] = array( 'name' => $u->display_name, 'level' => $lv, 'stars' => (int) get_user_meta( $u->ID, '_frogvu_academy_stars', true ) );
		}
		usort( $rows, function ( $a, $b ) { return $b['level'] <=> $a['level'] ?: $b['stars'] <=> $a['stars']; } );
		set_transient( 'frogvu_app_academy_board', $rows, 5 * MINUTE_IN_SECONDS );
	}
	return $rows;
}

/** Shortcode [frogvu_hoc_vien]: chèn Học viện vào bất kỳ trang nào (ví dụ /hoc-vien/). */
add_shortcode( 'frogvu_hoc_vien', function () {
	$user = wp_get_current_user();
	$cfg  = array(
		'api'      => esc_url_raw( rest_url( FROGVU_APP_NS ) ),
		'nonce'    => is_user_logged_in() ? wp_create_nonce( 'wp_rest' ) : '',
		'loggedIn' => is_user_logged_in(),
		'loginUrl' => wp_login_url( get_permalink() ),
		'name'     => is_user_logged_in() ? $user->display_name : '',
	);
	if ( ! defined( 'DONOTCACHEPAGE' ) && is_user_logged_in() ) { define( 'DONOTCACHEPAGE', true ); } // nonce riêng từng người
	$js = frogvu_app_academy_bundle();
	return '<div id="frogvu-academy" style="min-height:420px"></div>'
		. '<script>window.FROGVU_ACADEMY=' . wp_json_encode( $cfg ) . ';</script>'
		. '<script>' . $js . '</script>';
} );

function frogvu_app_academy_bundle() {
	/* FROGVU_ACADEMY_BUNDLE_START */
	$js = <<<'FROGVU_JS'
"use strict";(()=>{var M=[{id:1,name:"Nh\u1EADp m\xF4n v\xE0ng",title:"N\xF2ng n\u1ECDc t\u1EADp b\u01A1i",icon:"water",drills:["profit","pipValue"],questions:[{q:"XAUUSD l\xE0 g\xEC?",options:["Gi\xE1 1 ounce v\xE0ng t\xEDnh b\u1EB1ng USD","Gi\xE1 1 l\u01B0\u1EE3ng v\xE0ng SJC","Ch\u1EC9 s\u1ED1 \u0111\u1ED3ng USD"],answer:0,explain:"XAU l\xE0 m\xE3 v\xE0ng, USD l\xE0 \u0111\u1ED3ng \u0111\u1ECBnh gi\xE1: gi\xE1 1 ounce v\xE0ng theo USD."},{q:"1 ounce (troy) v\xE0ng x\u1EA5p x\u1EC9 bao nhi\xEAu gram?",options:["28,3 g","31,1 g","37,5 g"],answer:1,explain:"1 troy ounce \u2248 31,1 g. 1 l\u01B0\u1EE3ng (c\xE2y) v\xE0ng Vi\u1EC7t Nam l\xE0 37,5 g."},{q:"1 lot XAUUSD ti\xEAu chu\u1EA9n l\xE0 bao nhi\xEAu ounce?",options:["1 oz","100 oz","1.000 oz"],answer:1,explain:"1 lot = 100 oz, 0,1 lot = 10 oz, 0,01 lot = 1 oz."},{q:"L\u1EC7nh Mua (Buy) c\xF3 l\xE3i khi n\xE0o?",options:["Gi\xE1 t\u0103ng","Gi\xE1 gi\u1EA3m","Gi\xE1 \u0111\u1EE9ng y\xEAn"],answer:0,explain:"Mua th\u1EA5p b\xE1n cao: l\u1EC7nh Mua l\xE3i khi gi\xE1 t\u0103ng sau khi v\xE0o l\u1EC7nh."},{q:"L\u1EC7nh B\xE1n (Sell) trong forex ngh\u0129a l\xE0?",options:["Ph\u1EA3i c\xF3 v\xE0ng m\u1EDBi b\xE1n \u0111\u01B0\u1EE3c","Ki\u1EBFm l\u1EDDi khi gi\xE1 gi\u1EA3m","\u0110\xF3ng t\xE0i kho\u1EA3n"],answer:1,explain:"B\xE1n kh\u1ED1ng: v\xE0o l\u1EC7nh B\xE1n, gi\xE1 gi\u1EA3m th\xEC c\xF3 l\xE3i, kh\xF4ng c\u1EA7n s\u1EDF h\u1EEFu v\xE0ng."},{q:"Th\u1ECB tr\u01B0\u1EDDng v\xE0ng giao ngay qu\u1ED1c t\u1EBF m\u1EDF c\u1EEDa th\u1EBF n\xE0o?",options:["24 gi\u1EDD/ng\xE0y, 5 ng\xE0y/tu\u1EA7n","Ch\u1EC9 gi\u1EDD h\xE0nh ch\xEDnh VN","7 ng\xE0y/tu\u1EA7n"],answer:0,explain:"G\u1EA7n nh\u01B0 li\xEAn t\u1EE5c t\u1EEB s\xE1ng th\u1EE9 Hai \u0111\u1EBFn r\u1EA1ng s\xE1ng th\u1EE9 B\u1EA3y gi\u1EDD VN, ngh\u1EC9 cu\u1ED1i tu\u1EA7n."},{q:"V\xEC sao gi\xE1 v\xE0ng th\u01B0\u1EDDng bi\u1EBFn \u0111\u1ED9ng ng\u01B0\u1EE3c chi\u1EC1u \u0111\u1ED3ng USD?",options:["V\xE0ng \u0111\u01B0\u1EE3c \u0111\u1ECBnh gi\xE1 b\u1EB1ng USD","Do s\xE0n quy \u0111\u1ECBnh","Kh\xF4ng c\xF3 li\xEAn h\u1EC7 g\xEC"],answer:0,explain:"USD m\u1EA1nh l\xEAn th\xEC c\u1EA7n \xEDt USD h\u01A1n \u0111\u1EC3 mua 1 oz, gi\xE1 v\xE0ng th\u01B0\u1EDDng gi\u1EA3m (kh\xF4ng ph\u1EA3i l\xFAc n\xE0o c\u0169ng v\u1EADy)."},{q:"S\xE0n giao d\u1ECBch (broker) ki\u1EBFm ti\u1EC1n ch\u1EE7 y\u1EBFu t\u1EEB \u0111\xE2u?",options:["Spread v\xE0 ph\xED","L\xE3i c\u1EE7a trader","B\xE1n v\xE0ng v\u1EADt ch\u1EA5t"],answer:0,explain:"Spread, ph\xED hoa h\u1ED3ng, ph\xED qua \u0111\xEAm. H\xE3y ch\u1ECDn s\xE0n \u0111\u01B0\u1EE3c c\u1EA5p ph\xE9p, minh b\u1EA1ch."}]},{id:2,name:"Pip & lot",title:"\u1EBEch \u0111\u1EBFm pip",icon:"calculator",drills:["profit","pipValue","pipsBetween","spreadCost"],questions:[{q:"V\u1EDBi v\xE0ng, trader Vi\u1EC7t th\u01B0\u1EDDng g\u1ECDi 1 pip l\xE0 bao nhi\xEAu?",options:["0,01 USD","0,1 USD","1 USD"],answer:1,explain:"Quy \u01B0\u1EDBc ph\u1ED5 bi\u1EBFn: 1 pip = 0,1 USD; gi\xE1 \u0111i 1 USD = 10 pip."},{q:"Gi\xE1 v\xE0ng t\u1EEB 2650,0 l\xEAn 2652,5 l\xE0 bao nhi\xEAu pip?",options:["2,5 pip","25 pip","250 pip"],answer:1,explain:"2,5 USD \xF7 0,1 = 25 pip."},{q:"1 pip v\xE0ng \u0111\xE1ng gi\xE1 bao nhi\xEAu v\u1EDBi 1 lot?",options:["1 USD","10 USD","100 USD"],answer:1,explain:"100 oz \xD7 0,1 USD = 10 USD m\u1ED7i pip."},{q:"Spread l\xE0 g\xEC?",options:["Ch\xEAnh l\u1EC7ch gi\xE1 Mua v\xE0 gi\xE1 B\xE1n","Ph\xED r\xFAt ti\u1EC1n","\u0110\xF2n b\u1EA9y"],answer:0,explain:"Spread = Ask \u2212 Bid. M\u1ED7i l\u1EC7nh m\u1EDF ra \u0111\xE3 \xE2m m\u1ED9t kho\u1EA3n spread."},{q:"L\u1EC7nh Mua \u0111\xF3ng \u1EDF gi\xE1 n\xE0o?",options:["Ask","Bid","Gi\xE1 trung b\xECnh"],answer:1,explain:"Mua kh\u1EDBp \u1EDF Ask, \u0111\xF3ng (b\xE1n ra) \u1EDF Bid. L\u1EC7nh B\xE1n th\xEC ng\u01B0\u1EE3c l\u1EA1i."},{q:"Swap (ph\xED qua \u0111\xEAm) ph\xE1t sinh khi n\xE0o?",options:["Gi\u1EEF l\u1EC7nh qua th\u1EDDi \u0111i\u1EC3m chuy\u1EC3n ng\xE0y c\u1EE7a s\xE0n","M\u1ED7i l\u1EA7n m\u1EDF l\u1EC7nh","Khi n\u1EA1p ti\u1EC1n"],answer:0,explain:"Gi\u1EEF l\u1EC7nh qua gi\u1EDD ch\u1ED1t ng\xE0y (th\u01B0\u1EDDng kho\u1EA3ng 4\u20135h s\xE1ng VN) s\u1EBD b\u1ECB t\xEDnh/nh\u1EADn swap."},{q:"0,05 lot v\xE0ng t\u01B0\u01A1ng \u0111\u01B0\u01A1ng bao nhi\xEAu ounce?",options:["0,5 oz","5 oz","50 oz"],answer:1,explain:"0,05 \xD7 100 = 5 oz."}]},{id:3,name:"Qu\u1EA3n l\xFD v\u1ED1n",title:"\u1EBEch gi\u1EEF v\xED",icon:"wallet",drills:["riskAmount","lotSize","lossStreak","recovery"],questions:[{q:"Quy t\u1EAFc 1% ngh\u0129a l\xE0?",options:["M\u1ED7i l\u1EC7nh m\u1EA5t t\u1ED1i \u0111a ~1% v\u1ED1n n\u1EBFu ch\u1EA1m SL","M\u1ED7i ng\xE0y l\xE3i 1%","D\xF9ng 1% \u0111\xF2n b\u1EA9y"],answer:0,explain:"Gi\u1EDBi h\u1EA1n r\u1EE7i ro m\u1ED7i l\u1EC7nh \u0111\u1EC3 s\u1ED1ng s\xF3t qua chu\u1ED7i thua."},{q:"T\xEDnh kh\u1ED1i l\u01B0\u1EE3ng lot \u0111\xFAng c\xE1ch l\xE0?",options:["T\u1EEB s\u1ED1 ti\u1EC1n r\u1EE7i ro v\xE0 kho\u1EA3ng c\xE1ch SL","Theo c\u1EA3m gi\xE1c","Lu\xF4n 1 lot"],answer:0,explain:"Lot = Ti\u1EC1n r\u1EE7i ro \xF7 (s\u1ED1 pip SL \xD7 gi\xE1 tr\u1ECB pip/lot)."},{q:"S\u1EE5t 50% v\u1ED1n th\xEC c\u1EA7n l\xE3i bao nhi\xEAu % \u0111\u1EC3 v\u1EC1 l\u1EA1i v\u1ED1n c\u0169?",options:["50%","75%","100%"],answer:2,explain:"C\xF2n 50, c\u1EA7n th\xEAm 50 = l\xE3i 100% tr\xEAn s\u1ED1 c\xF2n l\u1EA1i."},{q:'V\xEC sao kh\xF4ng n\xEAn "all-in" m\u1ED9t l\u1EC7nh?',options:["M\u1ED9t l\u1EA7n sai c\xF3 th\u1EC3 m\u1EA5t g\u1EA7n h\u1EBFt v\u1ED1n","S\xE0n c\u1EA5m","V\xEC ph\xED cao h\u01A1n"],answer:0,explain:"Chu\u1ED7i thua lu\xF4n t\u1EDBi; d\u1ED3n v\u1ED1n m\u1ED9t l\u1EC7nh l\xE0 \u0111\xE1nh c\u01B0\u1EE3c s\u1ED1ng c\xF2n."},{q:"Gi\u1EDBi h\u1EA1n l\u1ED7 ng\xE0y (daily loss limit) d\xF9ng \u0111\u1EC3?",options:["D\u1EEBng giao d\u1ECBch khi \u0111\xE3 l\u1ED7 \u0111\u1EE7 m\u1EE9c \u0111\u1EB7t tr\u01B0\u1EDBc","T\u0103ng lot","T\xEDnh swap"],answer:0,explain:"V\xED d\u1EE5 l\u1ED7 3% trong ng\xE0y th\xEC ngh\u1EC9, tr\xE1nh tr\u1EA1ng th\xE1i cay c\xFA."},{q:"T\u0103ng g\u1EA5p \u0111\xF4i lot sau m\u1ED7i l\u1EC7nh thua (martingale) c\xF3 r\u1EE7i ro g\xEC?",options:["Chu\u1ED7i thua d\xE0i c\xF3 th\u1EC3 ch\xE1y t\xE0i kho\u1EA3n","Kh\xF4ng r\u1EE7i ro","Ch\u1EAFc ch\u1EAFn g\u1EE1 l\u1EA1i"],answer:0,explain:"Kh\u1ED1i l\u01B0\u1EE3ng t\u0103ng theo c\u1EA5p s\u1ED1 nh\xE2n, ch\u1EC9 c\u1EA7n 6\u20138 l\u1EC7nh thua li\xEAn ti\u1EBFp l\xE0 c\u1EA1n v\u1ED1n."}]},{id:4,name:"SL, TP & R:R",title:"\u1EBEch \u0111\u1EB7t b\u1EABy",icon:"shield-checkmark",drills:["rr","breakeven","lotSize","atrStop"],questions:[{q:"Stop loss n\xEAn \u0111\u1EB7t \u1EDF \u0111\xE2u?",options:["N\u01A1i \xFD t\u01B0\u1EDFng v\xE0o l\u1EC7nh b\u1ECB sai (sau \u0111\u1EC9nh/\u0111\xE1y g\u1EA7n)","Th\u1EADt s\xE1t \u0111\u1EC3 l\u1ED7 \xEDt","Kh\xF4ng c\u1EA7n \u0111\u1EB7t"],answer:0,explain:"SL theo c\u1EA5u tr\xFAc gi\xE1; qu\xE1 s\xE1t d\u1EC5 b\u1ECB qu\xE9t b\u1EDFi nhi\u1EC5u v\xE0 spread."},{q:"R:R 1:3 ngh\u0129a l\xE0?",options:["R\u1EE7i ro 1 ph\u1EA7n, m\u1EE5c ti\xEAu l\xE3i 3 ph\u1EA7n","Th\u1EAFng 3 l\u1EA7n m\u1EDBi thua 1","\u0110\xF2n b\u1EA9y 1:3"],answer:0,explain:"R l\xE0 s\u1ED1 ti\u1EC1n r\u1EE7i ro; m\u1EE5c ti\xEAu g\u1EA5p 3 l\u1EA7n."},{q:"D\u1EDDi SL xa h\u01A1n khi gi\xE1 \u0111i ng\u01B0\u1EE3c s\u1EBD?",options:["L\xE0m kho\u1EA3n l\u1ED7 l\u1EDBn h\u01A1n k\u1EBF ho\u1EA1ch","Gi\u1EA3m r\u1EE7i ro","T\u0103ng R:R"],answer:0,explain:"Ch\u1EC9 d\u1EDDi SL theo h\u01B0\u1EDBng gi\u1EA3m r\u1EE7i ro (v\u1EC1 ho\xE0 v\u1ED1n, trailing), kh\xF4ng n\u1EDBi ra."},{q:"Trailing stop l\xE0 g\xEC?",options:["SL t\u1EF1 d\u1EDDi theo gi\xE1 khi l\u1EC7nh c\xF3 l\xE3i","SL c\u1ED1 \u0111\u1ECBnh","L\u1EC7nh ch\u1EDD"],answer:0,explain:"Gi\xFAp kho\xE1 l\xE3i d\u1EA7n khi xu h\u01B0\u1EDBng ti\u1EBFp di\u1EC5n."},{q:"D\u1EDDi SL v\u1EC1 ho\xE0 v\u1ED1n (breakeven) n\xEAn l\xE0m khi?",options:["L\u1EC7nh \u0111\xE3 l\xE3i \u0111\u1EE7 xa, v\xED d\u1EE5 \u22651R","Ngay khi v\xE0o l\u1EC7nh","Khi \u0111ang l\u1ED7"],answer:0,explain:"D\u1EDDi qu\xE1 s\u1EDBm d\u1EC5 b\u1ECB qu\xE9t tr\u01B0\u1EDBc khi gi\xE1 ch\u1EA1y."},{q:"Tr\u01B0\u1EE3t gi\xE1 (slippage) qua SL hay x\u1EA3y ra khi?",options:["Ra tin m\u1EA1nh ho\u1EB7c gi\xE1 m\u1EDF c\xE1ch qu\xE3ng (gap)","Gi\u1EEFa phi\xEAn y\xEAn t\u0129nh","Kh\xF4ng bao gi\u1EDD"],answer:0,explain:"Thanh kho\u1EA3n m\u1ECFng l\xE0m l\u1EC7nh kh\u1EDBp \u1EDF gi\xE1 x\u1EA5u h\u01A1n SL."}]},{id:5,name:"Phi\xEAn giao d\u1ECBch",title:"\u1EBEch canh gi\u1EDD",icon:"time",drills:["session","session","pipsBetween"],questions:[{q:"Phi\xEAn n\xE0o v\xE0ng th\u01B0\u1EDDng bi\u1EBFn \u0111\u1ED9ng m\u1EA1nh nh\u1EA5t?",options:["Giao phi\xEAn London \u2013 New York","Gi\u1EEFa phi\xEAn \xC1","Cu\u1ED1i tu\u1EA7n"],answer:0,explain:"Hai th\u1ECB tr\u01B0\u1EDDng l\u1EDBn c\xF9ng m\u1EDF, thanh kho\u1EA3n v\xE0 bi\u1EBFn \u0111\u1ED9ng cao."},{q:"Vi\u1EC7t Nam c\xF3 \u0111\u1ED5i gi\u1EDD m\xF9a h\xE8 kh\xF4ng?",options:["Kh\xF4ng, lu\xF4n UTC+7","C\xF3","Tu\u1EF3 n\u0103m"],answer:0,explain:"Gi\u1EDD VN c\u1ED1 \u0111\u1ECBnh; London v\xE0 New York \u0111\u1ED5i gi\u1EDD n\xEAn gi\u1EDD m\u1EDF phi\xEAn theo gi\u1EDD VN thay \u0111\u1ED5i."},{q:"M\u1EF9 d\xF9ng gi\u1EDD m\xF9a h\xE8 (EDT) kho\u1EA3ng th\u1EDDi gian n\xE0o?",options:["T\u1EEB th\xE1ng 3 \u0111\u1EBFn \u0111\u1EA7u th\xE1ng 11","Th\xE1ng 6 \u0111\u1EBFn th\xE1ng 8","C\u1EA3 n\u0103m"],answer:0,explain:"Ch\u1EE7 nh\u1EADt th\u1EE9 hai th\xE1ng 3 \u0111\u1EBFn Ch\u1EE7 nh\u1EADt \u0111\u1EA7u ti\xEAn th\xE1ng 11."},{q:"L\xFAc chuy\u1EC3n ng\xE0y c\u1EE7a s\xE0n (kho\u1EA3ng 4\u20135h s\xE1ng VN) th\u01B0\u1EDDng c\xF3 g\xEC?",options:["Spread gi\xE3n r\u1ED9ng","Spread b\u1EB1ng 0","S\xE0n \u0111\xF3ng c\u1EEDa 3 ti\u1EBFng"],answer:0,explain:"Thanh kho\u1EA3n th\u1EA5p; tr\xE1nh \u0111\u1EC3 SL qu\xE1 s\xE1t l\xFAc n\xE0y."},{q:"Phi\xEAn \xC1 (Tokyo) v\u1EDBi v\xE0ng th\u01B0\u1EDDng?",options:["Bi\xEAn \u0111\u1ED9 nh\u1ECF h\u01A1n","Bi\u1EBFn \u0111\u1ED9ng m\u1EA1nh nh\u1EA5t ng\xE0y","Kh\xF4ng giao d\u1ECBch"],answer:0,explain:"Th\u01B0\u1EDDng \u0111i ngang t\xEDch lu\u1EF9, hay t\u1EA1o v\xF9ng cho phi\xEAn \xC2u ph\xE1 v\u1EE1."}]},{id:6,name:"Tin kinh t\u1EBF",title:"\u1EBEch nghe s\u1EA5m",icon:"flash",drills:["newsTime","newsTime","spreadCost"],questions:[{q:"NFP l\xE0 tin g\xEC?",options:["B\u1EA3ng l\u01B0\u01A1ng phi n\xF4ng nghi\u1EC7p M\u1EF9","L\u1EA1m ph\xE1t M\u1EF9","L\xE3i su\u1EA5t Fed"],answer:0,explain:"Non-Farm Payrolls, th\u01B0\u1EDDng ra th\u1EE9 S\xE1u \u0111\u1EA7u th\xE1ng."},{q:"CPI \u0111o l\u01B0\u1EDDng \u0111i\u1EC1u g\xEC?",options:["L\u1EA1m ph\xE1t gi\xE1 ti\xEAu d\xF9ng","S\u1ED1 vi\u1EC7c l\xE0m","S\u1EA3n l\u01B0\u1EE3ng c\xF4ng nghi\u1EC7p"],answer:0,explain:"CPI cao h\u01A1n d\u1EF1 b\xE1o th\u01B0\u1EDDng l\xE0m USD m\u1EA1nh, g\xE2y \xE1p l\u1EF1c l\xEAn v\xE0ng."},{q:"FOMC c\xF4ng b\u1ED1 g\xEC?",options:["Quy\u1EBFt \u0111\u1ECBnh l\xE3i su\u1EA5t c\u1EE7a Fed","D\u1EEF li\u1EC7u GDP","Gi\xE1 d\u1EA7u"],answer:0,explain:"K\xE8m h\u1ECDp b\xE1o c\u1EE7a Ch\u1EE7 t\u1ECBch Fed; v\xE0ng c\xF3 th\u1EC3 gi\u1EADt m\u1EA1nh hai chi\u1EC1u."},{q:"L\xE3i su\u1EA5t M\u1EF9 t\u0103ng th\u01B0\u1EDDng t\xE1c \u0111\u1ED9ng l\xEAn v\xE0ng th\u1EBF n\xE0o?",options:["G\xE2y \xE1p l\u1EF1c gi\u1EA3m","Lu\xF4n l\xE0m v\xE0ng t\u0103ng","Kh\xF4ng \u1EA3nh h\u01B0\u1EDFng"],answer:0,explain:"V\xE0ng kh\xF4ng tr\u1EA3 l\xE3i; l\xE3i su\u1EA5t th\u1EF1c cao l\xE0m gi\u1EEF v\xE0ng k\xE9m h\u1EA5p d\u1EABn (xu h\u01B0\u1EDBng chung)."},{q:"Tr\u01B0\u1EDBc tin \u0111\u1ECF, ng\u01B0\u1EDDi m\u1EDBi n\xEAn?",options:["Gi\u1EA3m lot ho\u1EB7c \u0111\u1EE9ng ngo\xE0i","V\xE0o lot l\u1EDBn \u0111\xF3n tin","B\u1ECF stop loss"],answer:0,explain:"Spread gi\xE3n, tr\u01B0\u1EE3t gi\xE1, gi\xE1 qu\xE9t hai chi\u1EC1u."},{q:'S\u1ED1 li\u1EC7u "Actual" t\u1ED1t h\u01A1n "Forecast" nhi\u1EC1u th\xEC?',options:["Th\u01B0\u1EDDng g\xE2y bi\u1EBFn \u0111\u1ED9ng m\u1EA1nh theo h\u01B0\u1EDBng b\u1EA5t ng\u1EDD","Gi\xE1 \u0111\u1EE9ng y\xEAn","S\xE0n hu\u1EF7 l\u1EC7nh"],answer:0,explain:"Th\u1ECB tr\u01B0\u1EDDng ph\u1EA3n \u1EE9ng v\u1EDBi ch\xEAnh l\u1EC7ch so v\u1EDBi k\u1EF3 v\u1ECDng, kh\xF4ng ph\u1EA3i con s\u1ED1 tuy\u1EC7t \u0111\u1ED1i."}]},{id:7,name:"\u0110\u1ECDc bi\u1EC3u \u0111\u1ED3",title:"\u1EBEch soi n\u1EBFn",icon:"stats-chart",drills:["candle","candle","trend"],questions:[{q:"N\u1EBFn t\u0103ng (xanh) cho bi\u1EBFt?",options:["Gi\xE1 \u0111\xF3ng c\u1EEDa cao h\u01A1n gi\xE1 m\u1EDF c\u1EEDa","Gi\xE1 m\u1EDF c\u1EEDa cao h\u01A1n \u0111\xF3ng c\u1EEDa","Kh\u1ED1i l\u01B0\u1EE3ng l\u1EDBn"],answer:0,explain:"Th\xE2n n\u1EBFn t\u1EEB Open l\xEAn Close."},{q:"B\xF3ng n\u1EBFn (r\xE2u) tr\xEAn d\xE0i th\u1EC3 hi\u1EC7n?",options:["Gi\xE1 t\u1EEBng l\xEAn cao nh\u01B0ng b\u1ECB \u0111\u1EA9y xu\u1ED1ng","L\u1EF1c mua \xE1p \u0111\u1EA3o \u0111\u1EBFn cu\u1ED1i","Kh\xF4ng \xFD ngh\u0129a"],answer:0,explain:"B\xEAn b\xE1n ph\u1EA3n c\xF4ng t\u1EEB v\xF9ng gi\xE1 cao."},{q:"Xu h\u01B0\u1EDBng t\u0103ng \u0111\u01B0\u1EE3c x\xE1c \u0111\u1ECBnh b\u1EDFi?",options:["\u0110\u1EC9nh sau cao h\u01A1n \u0111\u1EC9nh tr\u01B0\u1EDBc, \u0111\xE1y sau cao h\u01A1n \u0111\xE1y tr\u01B0\u1EDBc","M\u1ED9t n\u1EBFn xanh d\xE0i","Gi\xE1 tr\xEAn 2000"],answer:0,explain:"C\u1EA5u tr\xFAc \u0111\u1EC9nh \u2013 \u0111\xE1y cao d\u1EA7n (higher highs, higher lows)."},{q:"V\xF9ng h\u1ED7 tr\u1EE3 l\xE0?",options:["V\xF9ng gi\xE1 t\u1EEBng ch\u1EB7n \u0111\xE0 gi\u1EA3m","V\xF9ng gi\xE1 t\u1EEBng ch\u1EB7n \u0111\xE0 t\u0103ng","Gi\xE1 m\u1EDF c\u1EEDa ng\xE0y"],answer:0,explain:"N\u01A1i l\u1EF1c mua t\u1EEBng xu\u1EA5t hi\u1EC7n; ph\xE1 v\u1EE1 c\xF3 th\u1EC3 \u0111\u1EA3o vai th\xE0nh kh\xE1ng c\u1EF1."},{q:"N\u1EBFn Doji cho bi\u1EBFt?",options:["L\u01B0\u1EE1ng l\u1EF1, gi\xE1 \u0111\xF3ng \u2248 gi\xE1 m\u1EDF","Ch\u1EAFc ch\u1EAFn \u0111\u1EA3o chi\u1EC1u","Xu h\u01B0\u1EDBng r\u1EA5t m\u1EA1nh"],answer:0,explain:"C\u1EA7n x\xE1c nh\u1EADn th\xEAm; m\u1ED9t m\xECnh Doji kh\xF4ng ph\u1EA3i t\xEDn hi\u1EC7u."},{q:"Khung th\u1EDDi gian l\u1EDBn (H4, D1) so v\u1EDBi khung nh\u1ECF (M5)?",options:["Cho b\u1EE9c tranh xu h\u01B0\u1EDBng \u0111\xE1ng tin h\u01A1n","Lu\xF4n k\xE9m ch\xEDnh x\xE1c","Kh\xF4ng li\xEAn quan"],answer:0,explain:"Th\u01B0\u1EDDng x\xE1c \u0111\u1ECBnh xu h\u01B0\u1EDBng \u1EDF khung l\u1EDBn, t\xECm \u0111i\u1EC3m v\xE0o \u1EDF khung nh\u1ECF."}]},{id:8,name:"Ch\u1EC9 b\xE1o",title:"\u1EBEch d\xF9ng k\xEDnh",icon:"analytics",drills:["atrStop","rsi","ema"],questions:[{q:"RSI tr\xEAn 70 th\u01B0\u1EDDng \u0111\u01B0\u1EE3c hi\u1EC3u l\xE0?",options:["V\xF9ng qu\xE1 mua","V\xF9ng qu\xE1 b\xE1n","T\xEDn hi\u1EC7u mua ch\u1EAFc ch\u1EAFn"],answer:0,explain:"Trong xu h\u01B0\u1EDBng m\u1EA1nh RSI c\xF3 th\u1EC3 \u1EDF tr\xEAn 70 r\u1EA5t l\xE2u; kh\xF4ng t\u1EF1 \u0111\u1ED9ng l\xE0 t\xEDn hi\u1EC7u b\xE1n."},{q:"ATR \u0111o l\u01B0\u1EDDng \u0111i\u1EC1u g\xEC?",options:["Bi\xEAn \u0111\u1ED9 dao \u0111\u1ED9ng trung b\xECnh","Xu h\u01B0\u1EDBng t\u0103ng/gi\u1EA3m","Kh\u1ED1i l\u01B0\u1EE3ng"],answer:0,explain:"Hay d\xF9ng \u0111\u1EC3 \u0111\u1EB7t SL theo bi\u1EBFn \u0111\u1ED9ng, v\xED d\u1EE5 1,5 \xD7 ATR."},{q:"Gi\xE1 n\u1EB1m tr\xEAn EMA200 th\u01B0\u1EDDng g\u1EE3i \xFD?",options:["\u01AFu ti\xEAn xu h\u01B0\u1EDBng t\u0103ng","\u01AFu ti\xEAn xu h\u01B0\u1EDBng gi\u1EA3m","Th\u1ECB tr\u01B0\u1EDDng \u0111\xF3ng c\u1EEDa"],answer:0,explain:"B\u1ED9 l\u1ECDc xu h\u01B0\u1EDBng d\xE0i h\u1EA1n ph\u1ED5 bi\u1EBFn."},{q:"MACD c\u1EAFt l\xEAn \u0111\u01B0\u1EDDng t\xEDn hi\u1EC7u th\u01B0\u1EDDng \u0111\u01B0\u1EE3c xem l\xE0?",options:["\u0110\u1ED9ng l\u01B0\u1EE3ng t\u0103ng","\u0110\u1ED9ng l\u01B0\u1EE3ng gi\u1EA3m","H\u1EBFt phi\xEAn"],answer:0,explain:"Ch\u1EC9 b\xE1o tr\u1EC5; n\xEAn k\u1EBFt h\u1EE3p c\u1EA5u tr\xFAc gi\xE1 v\xE0 qu\u1EA3n l\xFD r\u1EE7i ro."},{q:"D\u1EA3i Bollinger co h\u1EB9p (squeeze) th\u01B0\u1EDDng b\xE1o hi\u1EC7u?",options:["Bi\u1EBFn \u0111\u1ED9ng s\u1EAFp t\u0103ng m\u1EA1nh","Gi\xE1 s\u1EBD \u0111\u1EE9ng y\xEAn m\xE3i","Xu h\u01B0\u1EDBng k\u1EBFt th\xFAc ch\u1EAFc ch\u1EAFn"],answer:0,explain:"Sau giai \u0111o\u1EA1n n\xE9n th\u01B0\u1EDDng l\xE0 pha bung, nh\u01B0ng kh\xF4ng bi\u1EBFt tr\u01B0\u1EDBc h\u01B0\u1EDBng."},{q:"D\xF9ng qu\xE1 nhi\u1EC1u ch\u1EC9 b\xE1o c\xF9ng l\xFAc d\u1EC5 d\u1EABn \u0111\u1EBFn?",options:['T\xEDn hi\u1EC7u m\xE2u thu\u1EABn, "t\xEA li\u1EC7t ph\xE2n t\xEDch"',"Th\u1EAFng 100%","S\xE0n kho\xE1 t\xE0i kho\u1EA3n"],answer:0,explain:"\xCDt m\xE0 hi\u1EC3u r\xF5 t\u1ED1t h\u01A1n nhi\u1EC1u m\xE0 r\u1ED1i."}]},{id:9,name:"T\xE2m l\xFD",title:"\u1EBEch thi\u1EC1n",icon:"leaf",drills:["lossStreak","expectancy","recovery"],questions:[{q:"FOMO l\xE0?",options:["S\u1EE3 l\u1EE1 c\u01A1 h\u1ED9i n\xEAn v\xE0o l\u1EC7nh v\u1ED9i","M\u1ED9t ch\u1EC9 b\xE1o","Lo\u1EA1i l\u1EC7nh ch\u1EDD"],answer:0,explain:"Nh\u01B0 \u1EBFch nh\u1EA3y khi m\u1ED3i ch\u01B0a t\u1EDBi t\u1EA7m: th\u01B0\u1EDDng h\u1EE5t."},{q:"Revenge trading (g\u1EE1 l\u1EC7nh) l\xE0?",options:["V\xE0o l\u1EC7nh l\u1EDBn h\u01A1n ngay sau thua \u0111\u1EC3 g\u1EE1","Giao d\u1ECBch theo tin","D\u1EDDi SL v\u1EC1 ho\xE0 v\u1ED1n"],answer:0,explain:"Hay bi\u1EBFn m\u1ED9t l\u1EC7nh thua nh\u1ECF th\xE0nh ng\xE0y thua l\u1EDBn."},{q:"L\u1EC7nh thua nh\u01B0ng \u0111\xFAng k\u1EBF ho\u1EA1ch l\xE0?",options:["L\u1EC7nh ch\u1EA5p nh\u1EADn \u0111\u01B0\u1EE3c","L\u1EC7nh t\u1EC7","L\u1ED7i c\u1EE7a s\xE0n"],answer:0,explain:"K\u1EBFt qu\u1EA3 t\u1EEBng l\u1EC7nh c\xF3 may r\u1EE7i; k\u1EF7 lu\u1EADt m\u1EDBi l\u1EB7p l\u1EA1i \u0111\u01B0\u1EE3c."},{q:"Sau 3 l\u1EC7nh thua li\xEAn ti\u1EBFp, vi\u1EC7c n\xEAn l\xE0m l\xE0?",options:["Ngh\u1EC9, xem l\u1EA1i nh\u1EADt k\xFD","Nh\xE2n \u0111\xF4i lot","B\u1ECF stop loss"],answer:0,explain:"B\u1EA3o v\u1EC7 tr\u1EA1ng th\xE1i t\xE2m l\xFD quan tr\u1ECDng nh\u01B0 b\u1EA3o v\u1EC7 v\u1ED1n."},{q:"Thi\xEAn ki\u1EBFn x\xE1c nh\u1EADn (confirmation bias) l\xE0?",options:["Ch\u1EC9 t\xECm th\xF4ng tin \u1EE7ng h\u1ED9 l\u1EC7nh m\xECnh \u0111ang gi\u1EEF","X\xE1c nh\u1EADn l\u1EC7nh v\u1EDBi s\xE0n","\u0110\u1ECDc l\u1ECBch kinh t\u1EBF"],answer:0,explain:"H\xE3y t\u1EF1 h\u1ECFi: \u0111i\u1EC1u g\xEC s\u1EBD ch\u1EE9ng minh m\xECnh sai?"},{q:"Nh\u1EADt k\xFD giao d\u1ECBch gi\xFAp g\xEC nh\u1EA5t?",options:["T\xECm l\u1ED7i l\u1EB7p l\u1EA1i v\xE0 \u0111i\u1EC3m m\u1EA1nh","T\u0103ng \u0111\xF2n b\u1EA9y","Gi\u1EA3m spread"],answer:0,explain:"Ghi l\xFD do v\xE0o l\u1EC7nh, c\u1EA3m x\xFAc, c\xF3 \u0111\xFAng k\u1EBF ho\u1EA1ch kh\xF4ng."}]},{id:10,name:"K\u1EBF ho\u1EA1ch",title:"\u1EBEch ch\xFAa",icon:"trophy",drills:["expectancy","margin","lotSize","breakeven"],questions:[{q:"K\u1EF3 v\u1ECDng (expectancy) d\u01B0\u01A1ng ngh\u0129a l\xE0?",options:["Trung b\xECnh m\u1ED7i l\u1EC7nh c\xF3 l\xE3i trong d\xE0i h\u1EA1n","L\u1EC7nh n\xE0o c\u0169ng th\u1EAFng","Kh\xF4ng bao gi\u1EDD thua"],answer:0,explain:"E = T\u1EF7 l\u1EC7 th\u1EAFng \xD7 L\xE3i TB \u2212 T\u1EF7 l\u1EC7 thua \xD7 L\u1ED7 TB."},{q:"K\u1EBF ho\u1EA1ch giao d\u1ECBch c\u1EA7n c\xF3?",options:["\u0110i\u1EC1u ki\u1EC7n v\xE0o/ra, r\u1EE7i ro, gi\u1EDD giao d\u1ECBch, quy t\u1EAFc d\u1EEBng","Ch\u1EC9 m\u1EE5c ti\xEAu l\xE3i","T\xEAn s\xE0n"],answer:0,explain:"Vi\u1EBFt ra tr\u01B0\u1EDBc, l\xE0m theo khi th\u1ECB tr\u01B0\u1EDDng ch\u1EA1y."},{q:"Backtest l\xE0?",options:["Ki\u1EC3m th\u1EED chi\u1EBFn l\u01B0\u1EE3c tr\xEAn d\u1EEF li\u1EC7u qu\xE1 kh\u1EE9","Giao d\u1ECBch th\u1EADt","N\u1EA1p ti\u1EC1n th\u1EED"],answer:0,explain:"Qu\xE1 kh\u1EE9 kh\xF4ng \u0111\u1EA3m b\u1EA3o t\u01B0\u01A1ng lai, nh\u01B0ng lo\u1EA1i \u0111\u01B0\u1EE3c chi\u1EBFn l\u01B0\u1EE3c t\u1EC7."},{q:"\u0110\xF2n b\u1EA9y cao nguy hi\u1EC3m nh\u1EA5t khi?",options:["D\xF9ng n\xF3 \u0111\u1EC3 m\u1EDF kh\u1ED1i l\u01B0\u1EE3ng qu\xE1 l\u1EDBn","T\xEDnh lot theo % r\u1EE7i ro","C\xF3 \u0111\u1EB7t SL"],answer:0,explain:"R\u1EE7i ro n\u1EB1m \u1EDF kh\u1ED1i l\u01B0\u1EE3ng, kh\xF4ng ph\u1EA3i con s\u1ED1 \u0111\xF2n b\u1EA9y."},{q:"Margin call / stop out x\u1EA3y ra khi?",options:["K\xFD qu\u1EF9 kh\xF4ng \u0111\u1EE7 duy tr\xEC l\u1EC7nh","L\u1EC7nh ch\u1EA1m TP","R\xFAt ti\u1EC1n"],answer:0,explain:"S\xE0n c\u1EA3nh b\xE1o r\u1ED3i t\u1EF1 \u0111\xF3ng l\u1EC7nh l\u1ED7 khi m\u1EE9c k\xFD qu\u1EF9 d\u01B0\u1EDBi ng\u01B0\u1EE1ng."},{q:"Cam k\u1EBFt c\u1EE7a FrogVu v\u1EC1 t\xEDn hi\u1EC7u l\xE0?",options:["Kh\xF4ng ph\xE1t t\xEDn hi\u1EC7u, ch\u1EC9 d\u1EA1y k\u1EF7 lu\u1EADt v\xE0 ki\u1EBFn th\u1EE9c","Ph\xE1t t\xEDn hi\u1EC7u ch\u1EAFc th\u1EAFng","G\u1ED3ng l\u1ED7 h\u1ED9"],answer:0,explain:"Ki\xEAn nh\u1EABn ch\u1EDD. Nh\u1EA3y \u0111\xFAng l\xFAc. T\u1EF1 ch\u1ECBu tr\xE1ch nhi\u1EC7m quy\u1EBFt \u0111\u1ECBnh c\u1EE7a m\xECnh."}]}],C=M.length*10;var G={levels:{},xp:0,updated:0};function tn(i){let n=i>>>0;return()=>{n=n+1831565813>>>0;let t=n;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}var h=(i,n)=>n[Math.floor(i()*n.length)],k=(i,n,t)=>n+Math.floor(i()*(t-n+1)),c=(i,n=2)=>Math.round(i*10**n)/10**n,w=(i,n=2)=>i.toLocaleString("vi-VN",{maximumFractionDigits:n});function D(i,n){let t=[...n];for(let a=t.length-1;a>0;a--){let e=Math.floor(i()*(a+1));[t[a],t[e]]=[t[e],t[a]]}return t}function S(i,n,t,a,e,o){let s=new Set([e(t)]),l=[t];for(let b of a){let r=e(b);if(!s.has(r)&&Number.isFinite(b)&&b>0&&(s.add(r),l.push(b)),l.length===4)break}for(let b of[2,.5,5,3,.2,1.5,4,.25,6,8]){if(l.length>=4)break;let r=t*b;s.has(e(r))||(s.add(e(r)),l.push(r))}let p=D(i,l);return{q:n,options:p.map(e),answer:p.indexOf(t),explain:o}}var T=i=>`${w(c(i,2))} USD`,j=i=>`${i.toFixed(2)} lot`,P=i=>`${w(c(i,1),1)}%`,an={profit(i,n){let t=h(i,n<.4?[.01,.1,1]:[.02,.05,.15,.3,.5]),a=k(i,2,n<.4?10:35),e=i()<.5?"Mua":"B\xE1n",o=t*100*a;return S(i,`${e} ${t} lot v\xE0ng, gi\xE1 ch\u1EA1y ${a} USD theo h\u01B0\u1EDBng c\xF3 l\u1EE3i. L\xE3i bao nhi\xEAu?`,o,[o*10,o/10,t*a,o*2],T,`${t} lot \xD7 100 oz \xD7 ${a} USD = ${T(o)}.`)},pipValue(i){let n=h(i,[.01,.02,.05,.1,.2,.5,1,2]),t=n*10;return S(i,`V\u1EDBi ${n} lot v\xE0ng, 1 pip (0,1 USD) \u0111\xE1ng gi\xE1 bao nhi\xEAu?`,t,[t*10,t/10,n*100],T,`${n} \xD7 100 oz \xD7 0,1 USD = ${T(t)} m\u1ED7i pip.`)},pipsBetween(i,n){let t=2600+k(i,0,150)+k(i,0,9)/10,a=c(k(i,5,n<.5?60:250)/10,1),e=c(t+(i()<.5?a:-a),1),o=c(a*10,0);return S(i,`Gi\xE1 v\xE0ng \u0111i t\u1EEB ${t.toFixed(1)} \u0111\u1EBFn ${e.toFixed(1)}. \u0110\xF3 l\xE0 bao nhi\xEAu pip?`,o,[o/10,o*10,o+10,o-5],s=>`${w(s,1)} pip`,`|${e.toFixed(1)} \u2212 ${t.toFixed(1)}| = ${a} USD = ${o} pip (1 pip = 0,1 USD).`)},spreadCost(i){let n=h(i,[.05,.1,.2,.5,1]),t=h(i,[.2,.3,.4,.5,2,3]),a=n*100*t;return S(i,`Spread ${t} USD (${c(t*10,0)} pip), v\xE0o ${n} lot. Chi ph\xED spread l\xE0 bao nhi\xEAu?`,a,[a*10,a/10,t*n],T,`${n} \xD7 100 \xD7 ${t} = ${T(a)}. ${t>=2?"Spread n\xE0y gi\u1ED1ng l\xFAc ra tin \u0111\u1ECF!":""}`)},riskAmount(i){let n=h(i,[500,1e3,2e3,3500,5e3,1e4,25e3]),t=h(i,[.5,1,1.5,2]),a=n*t/100;return S(i,`V\u1ED1n ${w(n)} USD, r\u1EE7i ro ${w(t,1)}% m\u1ED7i l\u1EC7nh. S\u1ED1 ti\u1EC1n t\u1ED1i \u0111a ch\u1EA5p nh\u1EADn m\u1EA5t?`,a,[a*10,a/10,a*2,n*t],T,`${w(n)} \xD7 ${w(t,1)}% = ${T(a)}.`)},lotSize(i,n){let t=h(i,n<.5?[1e3,2e3,5e3]:[1500,3e3,7500,12e3,2e4]),a=h(i,[.5,1,2]),e=h(i,n<.5?[20,25,50,100]:[30,40,60,80,120,150]),o=t*a/100,s=Math.max(.01,Math.floor(o/(e*10)*100+1e-9)/100);return S(i,`V\u1ED1n ${w(t)} USD, r\u1EE7i ro ${a}%, SL ${e} pip. Kh\u1ED1i l\u01B0\u1EE3ng t\u1ED1i \u0111a (l\xE0m tr\xF2n xu\u1ED1ng)?`,s,[s*10,s/10,s*2,c(s+.01,2)],j,`R\u1EE7i ro ${T(o)} \xF7 (${e} pip \xD7 10 USD/pip/lot) = ${j(s)}.`)},lossStreak(i){let n=h(i,[1,2,5,10]),t=h(i,[5,8,10]),a=100*Math.pow(1-n/100,t);return S(i,`M\u1ED7i l\u1EC7nh r\u1EE7i ro ${n}% v\u1ED1n hi\u1EC7n c\xF3. Thua ${t} l\u1EC7nh li\xEAn ti\u1EBFp c\xF2n l\u1EA1i bao nhi\xEAu % v\u1ED1n?`,a,[100-n*t*1.3,100-n*t*.6,100-n,50],P,`(1 \u2212 ${n}%)^${t} \u2248 ${P(a)}. R\u1EE7i ro nh\u1ECF gi\xFAp s\u1ED1ng s\xF3t qua chu\u1ED7i thua.`)},recovery(i){let n=h(i,[10,20,25,30,40,50,60,75]),t=n/(100-n)*100;return S(i,`T\xE0i kho\u1EA3n s\u1EE5t ${n}%. C\u1EA7n l\xE3i bao nhi\xEAu % tr\xEAn s\u1ED1 c\xF2n l\u1EA1i \u0111\u1EC3 v\u1EC1 v\u1ED1n c\u0169?`,t,[n,n*1.5,n/2,t*1.5],P,`${n} \xF7 ${100-n} = ${P(t)}. S\u1EE5t c\xE0ng s\xE2u, g\u1EE1 c\xE0ng kh\xF3.`)},rr(i,n){let t=2600+k(i,0,150),a=h(i,n<.5?[2,4,5]:[3,3.5,6,7.5]),e=h(i,[1,1.5,2,3]),o=i()<.5,s=o?t-a:t+a,l=o?t+a*e:t-a*e;return S(i,`${o?"Mua":"B\xE1n"} t\u1EA1i ${t}, SL ${c(s,1)}, TP ${c(l,1)}. T\u1EF7 l\u1EC7 R:R l\xE0?`,e,[1/e,e+1,e*2],p=>`1 : ${w(c(p,2))}`,`R\u1EE7i ro ${a} USD, m\u1EE5c ti\xEAu ${c(a*e,1)} USD \u2192 1 : ${e}.`)},breakeven(i){let n=h(i,[1,1.5,2,3,4]),t=100/(1+n);return S(i,`V\u1EDBi R:R 1:${n}, c\u1EA7n th\u1EAFng t\u1ED1i thi\u1EC3u bao nhi\xEAu % s\u1ED1 l\u1EC7nh \u0111\u1EC3 ho\xE0 v\u1ED1n (ch\u01B0a t\xEDnh ph\xED)?`,t,[50,100-t,t/2,100/n],P,`1 \xF7 (1 + ${n}) = ${P(t)}.`)},atrStop(i){let n=h(i,[2.5,3,4,5.5,6,8]),t=h(i,[1,1.5,2]),a=c(n*t*10,0);return S(i,`ATR(14) khung H1 l\xE0 ${w(n,1)} USD. \u0110\u1EB7t SL = ${t} \xD7 ATR th\xEC SL c\xE1ch bao nhi\xEAu pip?`,a,[n*t,a*2,a/2,n*10],e=>`${w(e,1)} pip`,`${w(n,1)} \xD7 ${t} = ${w(n*t,2)} USD = ${a} pip.`)},session(i){let n=i()<.5,t=h(i,[{name:"London",open:8,off:n?1:0},{name:"New York",open:8,off:n?-4:-5},{name:"Tokyo",open:9,off:9}]),a=((t.open-t.off+7)%24+24)%24,e=s=>`${String((s%24+24)%24).padStart(2,"0")}:00`,o=D(i,[a,a+1,a-1,a+2].map(s=>(s%24+24)%24));return{q:`Phi\xEAn ${t.name} m\u1EDF c\u1EEDa l\xFAc ${t.open}:00 gi\u1EDD \u0111\u1ECBa ph\u01B0\u01A1ng${t.name==="Tokyo"?"":n?" (\u0111ang gi\u1EDD m\xF9a h\xE8)":" (m\xF9a \u0111\xF4ng)"}. \u0110\xF3 l\xE0 m\u1EA5y gi\u1EDD Vi\u1EC7t Nam?`,options:o.map(e),answer:o.indexOf(a),explain:`${t.name} UTC${t.off>=0?"+":""}${t.off}, Vi\u1EC7t Nam UTC+7 \u2192 ${e(a)}.`}},newsTime(i){let n=i()<.5,t=h(i,[{name:"NFP",et:8.5},{name:"CPI",et:8.5},{name:"FOMC",et:14}]),a=t.et+(n?11:12),e=s=>{let l=(s%24+24)%24;return`${String(Math.floor(l)).padStart(2,"0")}:${l%1?"30":"00"}`},o=D(i,[a,a+1,a-1,a+12]);return{q:`Tin ${t.name} ra l\xFAc ${e(t.et)} gi\u1EDD New York, khi M\u1EF9 \u0111ang ${n?"d\xF9ng gi\u1EDD m\xF9a h\xE8 (UTC\u22124)":"d\xF9ng gi\u1EDD m\xF9a \u0111\xF4ng (UTC\u22125)"}. Gi\u1EDD Vi\u1EC7t Nam l\xE0?`,options:o.map(e),answer:o.indexOf(a),explain:`Ch\xEAnh l\u1EC7ch ${n?11:12} gi\u1EDD \u2192 ${e(a)}${a>=24?" (s\xE1ng h\xF4m sau)":""} gi\u1EDD VN.`}},margin(i){let n=h(i,[.1,.5,1]),t=2600+k(i,0,100),a=h(i,[100,200,500]),e=n*100*t/a;return S(i,`M\u1EDF ${n} lot v\xE0ng gi\xE1 ${t}, \u0111\xF2n b\u1EA9y 1:${a}. K\xFD qu\u1EF9 c\u1EA7n kho\u1EA3ng bao nhi\xEAu?`,e,[e*10,e/10,n*100*t,e*2],T,`${n} \xD7 100 \xD7 ${t} \xF7 ${a} \u2248 ${T(e)}. K\xFD qu\u1EF9 nh\u1ECF kh\xF4ng c\xF3 ngh\u0129a r\u1EE7i ro nh\u1ECF!`)},expectancy(i){let n=h(i,[30,35,40,45,50,55,60]),t=h(i,[1,1.5,2,3]),a=n/100*t-(1-n/100),e=p=>`${p>=0?"+":""}${w(c(p,2))}R`,o=D(i,[a,a+.5,a-.4,n/100*t]),s=[...new Set(o.map(p=>c(p,2)))];for(;s.length<4;)s.push(c(a+s.length*.25,2));let l=D(i,s);return{q:`T\u1EF7 l\u1EC7 th\u1EAFng ${n}%, m\u1ED7i l\u1EC7nh th\u1EAFng +${t}R, thua \u22121R. K\u1EF3 v\u1ECDng m\u1ED7i l\u1EC7nh?`,options:l.map(e),answer:l.indexOf(c(a,2)),explain:`${n}% \xD7 ${t} \u2212 ${100-n}% \xD7 1 = ${e(a)} m\u1ED7i l\u1EC7nh. ${a>0?"D\u01B0\u01A1ng: c\xF3 l\u1EE3i th\u1EBF.":"\xC2m: c\u1EA7n s\u1EEDa chi\u1EBFn l\u01B0\u1EE3c."}`}},candle(i){let n=2600+k(i,0,100)+k(i,0,9)/10,t=c(k(i,5,60)/10,1),a=i()<.5,e=c(a?n+t:n-t,1),o=c(k(i,1,50)/10,1),s=c(k(i,1,50)/10,1),l=c(Math.max(n,e)+o,1),p=c(Math.min(n,e)-s,1),b=h(i,["color","body","upper"]);if(b==="color"){let r=D(i,["N\u1EBFn t\u0103ng","N\u1EBFn gi\u1EA3m","N\u1EBFn Doji"]);return{q:`N\u1EBFn c\xF3 M\u1EDF ${n.toFixed(1)}, Cao ${l}, Th\u1EA5p ${p}, \u0110\xF3ng ${e}. \u0110\xE2y l\xE0 n\u1EBFn g\xEC?`,options:r,answer:r.indexOf(a?"N\u1EBFn t\u0103ng":"N\u1EBFn gi\u1EA3m"),explain:`\u0110\xF3ng ${a?"cao":"th\u1EA5p"} h\u01A1n M\u1EDF \u2192 n\u1EBFn ${a?"t\u0103ng":"gi\u1EA3m"}.`}}return b==="body"?S(i,`N\u1EBFn M\u1EDF ${n.toFixed(1)}, \u0110\xF3ng ${e}, Cao ${l}, Th\u1EA5p ${p}. Th\xE2n n\u1EBFn d\xE0i bao nhi\xEAu pip?`,t*10,[c((l-p)*10,0),t,o*10],r=>`${w(r,1)} pip`,`|\u0110\xF3ng \u2212 M\u1EDF| = ${t} USD = ${c(t*10,0)} pip.`):S(i,`N\u1EBFn M\u1EDF ${n.toFixed(1)}, \u0110\xF3ng ${e}, Cao ${l}, Th\u1EA5p ${p}. B\xF3ng tr\xEAn d\xE0i bao nhi\xEAu pip?`,c(o*10,0),[c(s*10,0)||7,c((l-p)*10,0),c(t*10,0)],r=>`${w(r,1)} pip`,`Cao \u2212 max(M\u1EDF, \u0110\xF3ng) = ${o} USD = ${c(o*10,0)} pip.`)},trend(i){let n=h(i,["up","down","side"]),t=2600+k(i,0,80),a=[];for(let s=0;s<6;s++){let l=n==="up"?s%2?-1:1.6:n==="down"?s%2?1:-1.6:s%2?-1.5:1.5;t=c(t+l*k(i,4,8),0),a.push(t)}let e=D(i,["Xu h\u01B0\u1EDBng t\u0103ng","Xu h\u01B0\u1EDBng gi\u1EA3m","\u0110i ngang"]),o=n==="up"?"Xu h\u01B0\u1EDBng t\u0103ng":n==="down"?"Xu h\u01B0\u1EDBng gi\u1EA3m":"\u0110i ngang";return{q:`C\xE1c \u0111\u1EC9nh/\u0111\xE1y li\xEAn ti\u1EBFp c\u1EE7a gi\xE1: ${a.join(" \u2192 ")}. C\u1EA5u tr\xFAc th\u1ECB tr\u01B0\u1EDDng l\xE0?`,options:e,answer:e.indexOf(o),explain:n==="up"?"\u0110\u1EC9nh v\xE0 \u0111\xE1y sau cao d\u1EA7n.":n==="down"?"\u0110\u1EC9nh v\xE0 \u0111\xE1y sau th\u1EA5p d\u1EA7n.":"\u0110\u1EC9nh, \u0111\xE1y dao \u0111\u1ED9ng trong m\u1ED9t v\xF9ng."}},rsi(i){let n=h(i,[12,22,28,45,50,55,72,78,88]),t=n>=70?"V\xF9ng qu\xE1 mua":n<=30?"V\xF9ng qu\xE1 b\xE1n":"V\xF9ng trung t\xEDnh",a=D(i,["V\xF9ng qu\xE1 mua","V\xF9ng qu\xE1 b\xE1n","V\xF9ng trung t\xEDnh"]);return{q:`RSI(14) \u0111ang \u1EDF ${n}. Theo c\xE1ch \u0111\u1ECDc th\xF4ng th\u01B0\u1EDDng, gi\xE1 \u0111ang \u1EDF?`,options:a,answer:a.indexOf(t),explain:"Tr\xEAn 70 qu\xE1 mua, d\u01B0\u1EDBi 30 qu\xE1 b\xE1n. Trong xu h\u01B0\u1EDBng m\u1EA1nh RSI c\xF3 th\u1EC3 \u1EDF v\xF9ng c\u1EF1c tr\u1ECB r\u1EA5t l\xE2u."}},ema(i){let n=2600+k(i,0,100),t=i()<.5,a=t?n+k(i,3,30):n-k(i,3,30),e=t?"\u01AFu ti\xEAn t\xECm \u0111i\u1EC3m Mua":"\u01AFu ti\xEAn t\xECm \u0111i\u1EC3m B\xE1n",o=D(i,["\u01AFu ti\xEAn t\xECm \u0111i\u1EC3m Mua","\u01AFu ti\xEAn t\xECm \u0111i\u1EC3m B\xE1n","V\xE0o c\u1EA3 hai chi\u1EC1u c\xF9ng l\xFAc"]);return{q:`Gi\xE1 v\xE0ng ${a}, EMA200 khung H4 \u1EDF ${n}. Theo b\u1ED9 l\u1ECDc xu h\u01B0\u1EDBng EMA200?`,options:o,answer:o.indexOf(e),explain:`Gi\xE1 ${t?"tr\xEAn":"d\u01B0\u1EDBi"} EMA200 \u2192 \u01B0u ti\xEAn l\u1EC7nh ${t?"Mua":"B\xE1n"} theo xu h\u01B0\u1EDBng, v\u1EABn c\u1EA7n SL.`}}},en=i=>M[Math.min(M.length,Math.ceil(i/10))-1],F=i=>i%10===0;function Q(i,n=0){let t=tn(i*7919+n*104729+17),a=en(i),e=F(i),o=(i-1)/(C-1),s=e?8:5,l=Math.round(45-o*20),p=[],b=e?M.slice(0,a.id):[a,...a.id>1?[M[a.id-2]]:[]],r=new Set;for(let E=0;E<s;E++){let m=E<(e?s:4)?e?h(t,b):a:h(t,b);if((E%2===1||t()<.25+o*.3)&&m.drills.length){let g=h(t,m.drills);p.push({...an[g](t,o),kind:g,time:l})}else{let g=m.questions.filter(L=>!r.has(L.q)),y=h(t,g.length?g:m.questions);r.add(y.q);let d=D(t,y.options.map((L,V)=>V));p.push({q:y.q,options:d.map(L=>y.options[L]),answer:d.indexOf(y.answer),explain:y.explain,kind:"concept",time:l})}}return{level:i,chapter:a.id,boss:e,questions:p,passAt:e?7:4}}function on(i,n){let t=n.questions.length;return i<n.passAt?0:i===t?3:i>=t-1?2:1}function Y(i,n){return n?20+i*2+n*5:0}function K(i){var t,a;let n=0;for(;n<C&&((a=(t=i.levels[String(n+1)])==null?void 0:t.stars)!=null?a:0)>0;)n++;return n}var O=(i,n)=>n<=K(i)+1;function _(i){return Object.values(i.levels).reduce((n,t)=>n+(t.stars||0),0)}function J(i,n,t,a){var l;let e=on(t,a),o=(l=i.levels[String(n)])!=null?l:{stars:0,best:0},s=Math.max(0,Y(n,e)-Y(n,o.stars));return{stars:e,gained:s,next:{xp:i.xp+s,updated:Date.now(),levels:{...i.levels,[String(n)]:{stars:Math.max(o.stars,e),best:Math.max(o.best,t)}}}}}function W(i,n){let t=i!=null?i:G,a=n!=null?n:G,e={...a.levels};for(let[o,s]of Object.entries(t.levels)){let l=e[o];e[o]=l?{stars:Math.max(l.stars,s.stars),best:Math.max(l.best,s.best)}:s}return{levels:e,xp:Math.max(t.xp,a.xp),updated:Math.max(t.updated,a.updated)}}var I=M.map(i=>i.title),Z=i=>i>=C?"\u1EBEch Huy\u1EC1n Tho\u1EA1i":I[Math.min(I.length-1,Math.floor(i/10))];var nn="frogvu.academy.v1",A=i=>String(i).replace(/[&<>"']/g,n=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[n]),H=(i="")=>`<svg class="${i}" viewBox="0 0 64 64" aria-hidden="true"><ellipse cx="32" cy="58" rx="20" ry="4" fill="#000" opacity=".18"/><rect x="5" y="22" width="54" height="34" rx="17" fill="#1E8F5F"/><circle cx="20" cy="22" r="12" fill="#1E8F5F"/><circle cx="44" cy="22" r="12" fill="#1E8F5F"/><ellipse cx="32" cy="44" rx="18" ry="10" fill="#DDF1E6"/><circle cx="20" cy="21" r="7" fill="#fff"/><circle cx="44" cy="21" r="7" fill="#E3A82B"/><circle cx="21" cy="22" r="3.2" fill="#12201A"/><circle cx="45" cy="22" r="3.2" fill="#12201A"/><circle cx="22.2" cy="20.6" r="1" fill="#fff"/><circle cx="46.2" cy="20.6" r="1" fill="#fff"/><path d="M24 39 Q32 46 40 39" fill="none" stroke="#0E3B2D" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="13" cy="36" rx="3" ry="1.8" fill="#F28C8C" opacity=".7"/><ellipse cx="51" cy="36" rx="3" ry="1.8" fill="#F28C8C" opacity=".7"/></svg>`,sn=`
.fva{--g0:#08241c;--g1:#0e3b2d;--g2:#157a55;--g3:#2fa36b;--lily:#3fbf8a;--mist:#ddf1e6;--gold:#f0bc4a;--gold2:#e3a82b;--ink:#f3f8f4;--mute:#a3c4b2;--bad:#ff7a6e;--good:#5ee08f;font-family:'Be Vietnam Pro',system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:var(--ink);background:radial-gradient(120% 60% at 50% 0%,#1d6b4f 0%,var(--g1) 45%,var(--g0) 100%);border-radius:24px;overflow:hidden;position:relative;line-height:1.5;font-size:16px;max-width:1100px;margin:0 auto}
.fva *{box-sizing:border-box;min-width:0}
.fva button{font:inherit;cursor:pointer;border:0}
.fva-top{display:grid;grid-template-columns:auto 1fr auto;gap:16px;align-items:center;padding:20px clamp(16px,4vw,32px) 8px}
.fva-frog{width:72px;height:72px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))}
.fva-h{margin:0;font-size:clamp(26px,4.2vw,40px);line-height:1.05;letter-spacing:-.02em;font-weight:900}
.fva-sub{color:var(--mute);font-size:14px;margin-top:4px}
.fva-lv{text-align:right}
.fva-lv b{display:block;font-size:clamp(34px,6vw,56px);line-height:1;color:var(--gold);font-weight:900;font-variant-numeric:tabular-nums}
.fva-lv span{font-size:13px;color:var(--mute)}
.fva-bar{margin:6px clamp(16px,4vw,32px) 0;height:10px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden}
.fva-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--gold2),var(--gold));border-radius:6px;transition:width .6s}
.fva-stats{display:flex;flex-wrap:wrap;gap:8px;padding:12px clamp(16px,4vw,32px) 4px}
.fva-chip{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:6px 12px;font-size:13px;font-weight:700;white-space:nowrap}
.fva-chip em{font-style:normal;color:var(--gold)}
.fva-login{margin-left:auto;background:var(--gold);color:#3b2a00;border-radius:999px;padding:6px 14px;font-weight:800;font-size:13px;text-decoration:none}
.fva-map{padding:8px clamp(10px,3vw,28px) 28px;display:grid;gap:14px}
.fva-ch{border-radius:20px;padding:14px 14px 16px;background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.1);position:relative}
.fva-ch.locked{opacity:.55}
.fva-chh{display:flex;align-items:baseline;gap:10px;margin:0 4px 10px}
.fva-chh b{font-size:18px;font-weight:900}
.fva-chh span{color:var(--mute);font-size:13px}
.fva-chh small{margin-left:auto;color:var(--gold);font-weight:800;font-size:13px;white-space:nowrap}
.fva-pads{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:8px;align-items:end;padding-top:16px}
.fva-pad{aspect-ratio:1;border-radius:50%;position:relative;background:radial-gradient(circle at 35% 30%,var(--lily),var(--g2) 70%);box-shadow:inset 0 -4px 0 rgba(0,0,0,.25),0 4px 10px rgba(0,0,0,.25);color:#fff;font-weight:900;font-size:clamp(12px,1.8vw,16px);display:flex;align-items:center;justify-content:center;transition:transform .15s}
.fva-pad::after{content:'';position:absolute;right:8%;top:42%;width:26%;height:16%;background:var(--g1);transform:rotate(-20deg);border-radius:2px}
.fva-pad:nth-child(even){transform:translateY(-8px)}
.fva-pad:hover:not(:disabled){transform:translateY(-4px) scale(1.06)}
.fva-pad.done{background:radial-gradient(circle at 35% 30%,#ffe08a,var(--gold2) 72%);color:#3b2a00}
.fva-pad.cur{outline:3px solid var(--gold);outline-offset:3px;animation:fva-pulse 1.4s ease-in-out infinite}
.fva-pad.boss{background:radial-gradient(circle at 35% 30%,#ff9c8a,#c2362b 75%)}
.fva-pad.boss.done{background:radial-gradient(circle at 35% 30%,#ffe08a,#e3a82b 60%,#c2362b)}
.fva-pad:disabled{background:radial-gradient(circle at 35% 30%,#4c6b5f,#2d4a3f 70%);color:#7fa08f;cursor:not-allowed}
.fva-pad .st{position:absolute;bottom:-14px;left:50%;transform:translateX(-50%);font-size:10px;letter-spacing:-1px;color:var(--gold);white-space:nowrap}
.fva-pad .crown{position:absolute;top:-16px;font-size:13px;line-height:1}
.fva-pad .me{position:absolute;width:120%;top:-70%;left:-10%;pointer-events:none;animation:fva-hop 1.6s ease-in-out infinite}
@keyframes fva-pulse{50%{outline-color:rgba(240,188,74,.35)}}
@keyframes fva-hop{50%{transform:translateY(-6px)}}
.fva-board{padding:0 clamp(16px,4vw,32px) 24px}
.fva-board h3{margin:0 0 8px;font-size:18px}
.fva-row{display:grid;grid-template-columns:28px 1fr auto auto;gap:10px;padding:8px 0;border-top:1px solid rgba(255,255,255,.1);font-size:14px;align-items:center}
.fva-row b{color:var(--gold)}
.fva-ov{position:absolute;inset:0;background:rgba(5,22,16,.88);backdrop-filter:blur(4px);display:flex;align-items:flex-start;justify-content:center;padding:clamp(12px,3vw,32px);z-index:5;overflow:auto}
.fva-card{width:100%;max-width:620px;background:var(--mist);color:#0e3b2d;border-radius:24px;padding:clamp(16px,3vw,28px);box-shadow:0 20px 50px rgba(0,0,0,.45);position:relative}
.fva-qh{display:flex;align-items:center;gap:10px;font-size:13px;font-weight:800;color:#3c6b56}
.fva-qh .x{margin-left:auto;background:transparent;color:#3c6b56;font-size:22px;line-height:1}
.fva-dots{display:flex;gap:5px;margin:10px 0}
.fva-dots i{flex:1;height:6px;border-radius:3px;background:#c4dccd}
.fva-dots i.ok{background:#1e8f5f}.fva-dots i.no{background:#c2362b}.fva-dots i.now{background:#e3a82b}
.fva-timer{height:6px;border-radius:3px;background:#c4dccd;overflow:hidden;margin-bottom:14px}
.fva-timer i{display:block;height:100%;background:linear-gradient(90deg,#c2362b,#e3a82b 30%,#1e8f5f);transform-origin:left;animation:fva-time linear forwards}
@keyframes fva-time{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.fva-q{font-size:clamp(18px,2.6vw,22px);font-weight:800;line-height:1.35;margin:0 0 14px}
.fva-opts{display:grid;gap:10px}
.fva-opt{text-align:left;background:#fff;color:#0e3b2d;border:2px solid #c4dccd!important;border-radius:16px;padding:14px 16px;font-size:16px;font-weight:600;display:flex;gap:12px;align-items:center;transition:transform .1s}
.fva-opt:hover:not(:disabled){transform:translateX(3px);border-color:#1e8f5f!important}
.fva-opt kbd{font:800 13px/1 inherit;background:#ddf1e6;border-radius:8px;padding:6px 8px;color:#157a55}
.fva-opt.ok{border-color:#1e8f5f!important;background:#e3f7ea}.fva-opt.no{border-color:#c2362b!important;background:#fde8e6}
.fva-ex{margin-top:12px;padding:12px 14px;border-radius:14px;background:#fff;display:flex;gap:10px;align-items:flex-start;font-size:15px}
.fva-ex svg{width:44px;height:44px;flex:none}
.fva-next{margin-top:14px;width:100%;background:#157a55;color:#fff;border-radius:16px;padding:14px;font-weight:900;font-size:17px}
.fva-end{text-align:center}
.fva-end .big{font-size:30px;font-weight:900;margin:6px 0}
.fva-end .stars{font-size:44px;letter-spacing:6px;color:#e3a82b}
.fva-end .stars s{color:#c4dccd;text-decoration:none}
.fva-end .frog{width:120px;height:120px;animation:fva-jump .9s ease-out}
@keyframes fva-jump{30%{transform:translateY(-40px) rotate(-10deg)}60%{transform:translateY(0) scaleY(.85)}}
.fva-btns{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px}
.fva-ghost{background:#fff;color:#157a55;border:2px solid #157a55!important;border-radius:16px;padding:13px;font-weight:900}
.fva-conf{position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:24px}
.fva-conf i{position:absolute;top:-10px;width:10px;height:14px;border-radius:2px;animation:fva-fall 1.8s ease-in forwards}
@keyframes fva-fall{to{transform:translateY(520px) rotate(540deg);opacity:0}}
.fva-foot{color:var(--mute);font-size:12px;text-align:center;padding:0 16px 18px}
@media(max-width:640px){.fva-top{grid-template-columns:auto 1fr}.fva-lv{grid-column:1/-1;text-align:left;display:flex;align-items:baseline;gap:8px}.fva-pads{grid-template-columns:repeat(5,minmax(0,1fr));row-gap:22px}.fva-pad:nth-child(even){transform:none}.fva-frog{width:56px;height:56px}}
@media(prefers-reduced-motion:reduce){.fva *{animation:none!important;transition:none!important}}
`;function rn(i,n={}){if(!document.getElementById("fva-css")){let r=document.createElement("style");r.id="fva-css",r.textContent=sn,document.head.appendChild(r)}i.classList.add("fva");let t=o(),a=null,e=!!(n.api&&n.loggedIn&&n.nonce);function o(){try{return{...G,...JSON.parse(localStorage.getItem(nn)||"{}")}}catch{return G}}function s(){try{localStorage.setItem(nn,JSON.stringify(t))}catch{}e&&fetch(`${n.api}/me/academy`,{method:"PUT",credentials:"same-origin",headers:{"Content-Type":"application/json","X-WP-Nonce":n.nonce},body:JSON.stringify({academy:t})}).then(()=>l()).catch(()=>{})}function l(){n.api&&fetch(`${n.api}/academy/leaderboard`).then(r=>r.json()).then(r=>{Array.isArray(r)&&(a=r,p())}).catch(()=>{})}e&&fetch(`${n.api}/me/academy`,{credentials:"same-origin",headers:{"X-WP-Nonce":n.nonce}}).then(r=>r.json()).then(r=>{r&&r.academy&&(t=W(t,r.academy),s(),p())}).catch(()=>{}),l();function p(){let r=K(t),E=_(t),m=M.map(g=>{let y=(g.id-1)*10+1,d=O(t,y),L=Array.from({length:10},(z,B)=>{var q,v;return(v=(q=t.levels[String(y+B)])==null?void 0:q.stars)!=null?v:0}).reduce((z,B)=>z+B,0),V=Array.from({length:10},(z,B)=>{let q=y+B,v=t.levels[String(q)],f=q===r+1;return`<button class="${["fva-pad",v!=null&&v.stars?"done":"",f?"cur":"",F(q)?"boss":""].join(" ")}" data-lv="${q}" ${O(t,q)?"":"disabled"} aria-label="C\u1EA5p ${q}${F(q)?" (tr\xF9m)":""}${v!=null&&v.stars?`, ${v.stars} sao`:""}">${F(q)?'<span class="crown">\u{1F451}</span>':""}${q}${v!=null&&v.stars?`<span class="st">${"\u2605".repeat(v.stars)}</span>`:""}${f?H("me"):""}</button>`}).join("");return`<section class="fva-ch ${d?"":"locked"}"><div class="fva-chh"><b>${g.id}. ${A(g.name)}</b><span>${A(g.title)}</span><small>${L}/30 \u2605</small></div><div class="fva-pads">${V}</div></section>`}).join(""),R=a&&a.length?`<div class="fva-board"><h3>B\u1EA3ng x\u1EBFp h\u1EA1ng H\u1ECDc vi\u1EC7n</h3>${a.slice(0,10).map((g,y)=>`<div class="fva-row"><span>${y+1}</span><span>${A(g.name)}</span><b>Lv ${Number(g.level)||0}</b><span>${Number(g.stars)||0}\u2605</span></div>`).join("")}</div>`:"";i.innerHTML=`
      <header class="fva-top">${H("fva-frog")}<div><h2 class="fva-h">H\u1ECDc vi\u1EC7n FrogVu</h2><div class="fva-sub">${A(Z(r))} \xB7 100 c\u1EA5p b\xE0i t\u1EADp giao d\u1ECBch v\xE0ng</div></div><div class="fva-lv"><b>Lv ${r}</b><span>/ ${C}</span></div></header>
      <div class="fva-bar" role="progressbar" aria-valuenow="${r}" aria-valuemin="0" aria-valuemax="100"><i style="width:${r}%"></i></div>
      <div class="fva-stats"><span class="fva-chip"><em>${t.xp}</em> XP</span><span class="fva-chip"><em>${E}</em>/300 \u2605</span><span class="fva-chip">Ti\u1EBFp theo: <em>c\u1EA5p ${Math.min(C,r+1)}</em></span>${n.api&&!n.loggedIn&&n.loginUrl?`<a class="fva-login" href="${A(n.loginUrl)}">\u0110\u0103ng nh\u1EADp \u0111\u1EC3 l\u01B0u & x\u1EBFp h\u1EA1ng</a>`:n.name?`<span class="fva-chip">\u{1F44B} ${A(n.name)}</span>`:""}</div>
      <div class="fva-map">${m}</div>${R}
      <div class="fva-foot">B\xE0i t\u1EADp gi\xE1o d\u1EE5c, kh\xF4ng ph\u1EA3i t\xEDn hi\u1EC7u giao d\u1ECBch. Ti\u1EBFn \u0111\u1ED9 ${e?"\u0111\u1ED3ng b\u1ED9 v\u1EDBi t\xE0i kho\u1EA3n frogvu.com v\xE0 app FrogVu":"l\u01B0u tr\xEAn tr\xECnh duy\u1EC7t n\xE0y"}.</div>`,i.querySelectorAll(".fva-pad").forEach(g=>g.addEventListener("click",()=>b(Number(g.dataset.lv))))}function b(r,E=0){var v;let m=Q(r,E+((v=t.levels[String(r)])!=null&&v.best?1:0)),R=[],g=0,y=0,d=document.createElement("div");d.className="fva-ov",i.appendChild(d);let L=()=>{clearTimeout(y),d.remove(),document.removeEventListener("keydown",V)},V=f=>{var x;f.key==="Escape"&&L();let $=Number(f.key),u=d.querySelectorAll(".fva-opt")[$-1];u&&!u.disabled&&u.click(),f.key==="Enter"&&((x=d.querySelector(".fva-next"))==null||x.click())};document.addEventListener("keydown",V);let z=()=>{let f=m.questions[g],$=m.questions.map((u,x)=>`<i class="${x<R.length?R[x]?"ok":"no":x===g?"now":""}"></i>`).join("");d.innerHTML=`<div class="fva-card" role="dialog" aria-label="C\u1EA5p ${r}">
        <div class="fva-qh">${m.boss?"\u{1F451} TR\xD9M \xB7 ":""}C\u1EA5p ${r} \xB7 ${A(M[m.chapter-1].name)} \xB7 C\xE2u ${g+1}/${m.questions.length}<button class="x" aria-label="Tho\xE1t">\xD7</button></div>
        <div class="fva-dots">${$}</div>
        <div class="fva-timer"><i style="animation-duration:${f.time}s"></i></div>
        <p class="fva-q">${A(f.q)}</p>
        <div class="fva-opts">${f.options.map((u,x)=>`<button class="fva-opt" data-k="${x}"><kbd>${x+1}</kbd>${A(u)}</button>`).join("")}</div>
        <div class="fva-after"></div></div>`,d.querySelector(".x").addEventListener("click",L),d.querySelectorAll(".fva-opt").forEach(u=>u.addEventListener("click",()=>B(Number(u.dataset.k)))),y=window.setTimeout(()=>B(-1),f.time*1e3)},B=f=>{clearTimeout(y);let $=m.questions[g],u=f===$.answer;R.push(u);let x=d.querySelector(".fva-timer i");x&&(x.style.animationPlayState="paused"),d.querySelectorAll(".fva-opt").forEach((N,X)=>{N.disabled=!0,X===$.answer?N.classList.add("ok"):X===f&&N.classList.add("no")});let U=g===m.questions.length-1;d.querySelector(".fva-after").innerHTML=`<div class="fva-ex">${H()}<div><b style="color:${u?"#157a55":"#c2362b"}">${u?"Chu\u1EA9n!":f<0?"H\u1EBFt gi\u1EDD!":"Ch\u01B0a \u0111\xFAng"}</b><br>${A($.explain)}</div></div><button class="fva-next">${U?"Xem k\u1EBFt qu\u1EA3":"C\xE2u ti\u1EBFp \u2192"}</button>`,d.querySelector(".fva-next").addEventListener("click",()=>{U?q():(g++,z())})},q=()=>{let f=R.filter(Boolean).length,$=J(t,r,f,m);t=$.next,s();let u=$.stars>0,x=r+1;d.innerHTML=`<div class="fva-card fva-end">${$.stars===3?'<div class="fva-conf">'+Array.from({length:40},(U,N)=>`<i style="left:${N*37%100}%;background:${["#f0bc4a","#3fbf8a","#ff7a6e","#ddf1e6"][N%4]};animation-delay:${N%10*.06}s"></i>`).join("")+"</div>":""}
        ${H("frog")}<div class="big" style="color:${u?"#157a55":"#c2362b"}">${u?m.boss?"H\u1EA1 g\u1EE5c tr\xF9m!":"Qua c\u1EA5p!":"Ch\u01B0a qua"}</div>
        <div class="stars">${"\u2605".repeat($.stars)}<s>${"\u2605".repeat(3-$.stars)}</s></div>
        <div>\u0110\xFAng <b>${f}/${m.questions.length}</b> \xB7 c\u1EA7n ${m.passAt} \u0111\u1EC3 qua${$.gained?` \xB7 <b style="color:#b07a00">+${$.gained} XP</b>`:""}</div>
        ${r===C&&u?"<p><b>B\u1EA1n \u0111\xE3 \u0111\u1EA1t Lv 100: \u1EBEch Huy\u1EC1n Tho\u1EA1i! \u{1F3C6}</b></p>":""}
        <div class="fva-btns"><button class="fva-ghost" data-a="retry">L\xE0m l\u1EA1i</button><button class="fva-next" style="margin:0" data-a="${u&&x<=C?"next":"map"}">${u&&x<=C?`C\u1EA5p ${x} \u2192`:"V\u1EC1 b\u1EA3n \u0111\u1ED3"}</button></div></div>`,p(),i.appendChild(d),d.querySelectorAll("[data-a]").forEach(U=>U.addEventListener("click",()=>{L(),U.dataset.a==="retry"&&b(r,E+1),U.dataset.a==="next"&&b(x)}))};z()}return p(),{progress:()=>t}}if(typeof document!="undefined"){let i=()=>{let n=document.getElementById("frogvu-academy");n&&!n.dataset.mounted&&(n.dataset.mounted="1",rn(n,window.FROGVU_ACADEMY||{}))};document.readyState==="loading"?document.addEventListener("DOMContentLoaded",i):i()}})();
FROGVU_JS;
	/* FROGVU_ACADEMY_BUNDLE_END */
	return $js;
}
