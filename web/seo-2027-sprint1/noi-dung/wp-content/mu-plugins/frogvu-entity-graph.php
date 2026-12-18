<?php
/**
 * Plugin Name: FrogVu Entity Graph (JSON-LD)
 * Description: Xuất một @graph thực thể (Person, Organization, ProfessionalService, WebSite, SoftwareApplication, DiscussionForumPosting) trên các trang WordPress/bbPress của frogvu.com. Cùng @id với khối JSON-LD trên trang tĩnh. Xóa file này để tắt.
 * Version: 1.0.0
 * Author: FrogVu
 *
 * Tương thích LiteSpeed Cache: không đặt cookie, không gọi nocache_headers(), không phân nhánh theo
 * người dùng đăng nhập, nên HTML giống nhau cho mọi khách và vẫn được cache bình thường.
 * Thẻ script có data-no-optimize/data-no-defer để LSCWP không gộp, hoãn hay làm trễ JSON-LD.
 *
 * Bộ lọc:
 *   add_filter( 'frogvu_eg_enabled', '__return_false' );          // tắt tạm
 *   add_filter( 'frogvu_eg_graph', function ( $graph ) { ... } );  // sửa/bỏ node
 */

defined( 'ABSPATH' ) || exit;

if ( ! function_exists( 'frogvu_eg_graph' ) ) {

	function frogvu_eg_site() {
		return 'https://frogvu.com';
	}

	/** Dữ liệu thực thể dùng chung. Sửa ở đây khi đổi thông tin. */
	function frogvu_eg_data() {
		$s = frogvu_eg_site();
		return array(
			'logo'      => $s . '/wp-content/uploads/2026/11/photo_2026-08-01_13-28-01.jpg',
			'phone'     => '+84968130650',
			'same_as'   => array(
				'https://www.youtube.com/@Frogvu',
				'https://www.youtube.com/@tradecungfrogvu',
				'https://www.tiktok.com/@frogvufx',
				'https://x.com/Frogvux',
				'https://www.facebook.com/JRFrogVu',
				'https://github.com/ForexfactoryVietnam',
				'https://t.me/FrogVuAI',
				'https://t.me/Forexfactoryvietnam',
				'https://www.binance.com/en/square/profile/Jrfrogvutrader',
			),
			'address'   => array(
				'@type'           => 'PostalAddress',
				'addressLocality' => 'Sông Công',
				'addressRegion'   => 'Thái Nguyên',
				'addressCountry'  => 'VN',
			),
			'area'      => array(
				array(
					'@type'           => 'City',
					'name'            => 'Sông Công',
					'containedInPlace' => array( '@type' => 'AdministrativeArea', 'name' => 'Thái Nguyên' ),
				),
				array( '@type' => 'Country', 'name' => 'Việt Nam' ),
			),
		);
	}

	/** Đường dẫn hiện tại, dạng "/abc/". */
	function frogvu_eg_path() {
		$p = (string) wp_parse_url( isset( $_SERVER['REQUEST_URI'] ) ? wp_unslash( $_SERVER['REQUEST_URI'] ) : '/', PHP_URL_PATH );
		$p = '/' . trim( $p, '/' ) . '/';
		return '//' === $p ? '/' : $p;
	}

	/** Ứng dụng trên site. "full" = mô tả đầy đủ khi đang ở đúng trang đó (trang WordPress). */
	function frogvu_eg_apps() {
		$s   = frogvu_eg_site();
		$org = array( '@id' => $s . '/#organization' );
		$vnd = array( '@type' => 'Offer', 'price' => '0', 'priceCurrency' => 'VND' );
		return array(
			'/chua-ech/'      => array(
				'@type' => array( 'VideoGame', 'WebApplication' ), '@id' => $s . '/chua-ech/#game',
				'name'  => 'Chùa Ếch', 'url' => $s . '/chua-ech/',
			),
			'/tram-bieu-do/'  => array(
				'@type' => 'WebApplication', '@id' => $s . '/tram-bieu-do/#app',
				'name'  => 'Trạm đọc biểu đồ XAU/USD', 'url' => $s . '/tram-bieu-do/',
			),
			'/cong-cu-hash/'  => array(
				'@type' => 'WebApplication', '@id' => $s . '/cong-cu-hash/#app',
				'name'  => 'Công cụ hash SHA-256, SHA-3, HMAC', 'url' => $s . '/cong-cu-hash/',
			),
			'/tao-ma-qr/'     => array(
				'@type' => 'WebApplication', '@id' => $s . '/tao-ma-qr/#app',
				'name'  => 'Tạo mã QR miễn phí', 'url' => $s . '/tao-ma-qr/',
			),
			'/app/'           => array(
				'@type' => 'SoftwareApplication', '@id' => $s . '/app/#app',
				'name'  => 'App FrogVu', 'url' => $s . '/app/',
				'full'  => array(
					'description'         => 'Ứng dụng web (PWA) mở diễn đàn trader vàng, tin vàng, lịch kinh tế và công cụ MT4 từ màn hình chính điện thoại hoặc máy tính. Miễn phí, dưới 1 MB.',
					'applicationCategory' => 'FinanceApplication',
					'operatingSystem'     => 'Android, iOS, Windows, macOS',
					'inLanguage'          => 'vi-VN',
					'isAccessibleForFree' => true,
					'offers'              => $vnd,
					'publisher'           => $org,
					'author'              => array( '@id' => $s . '/#person' ),
				),
			),
			'/bot-giao-dich/' => array(
				'@type' => 'SoftwareApplication', '@id' => $s . '/bot-giao-dich/#app',
				'name'  => 'Bot giao dịch FrogVu (EA MT4 cho XAUUSD)', 'url' => $s . '/bot-giao-dich/',
				'full'  => array(
					'description'         => 'Các bot (EA) MetaTrader 4 cho vàng XAUUSD do FrogVu phát triển, đang thử nghiệm trên tài khoản demo; kết quả kiểm thử công khai cả phần lỗ. Không bảo đảm lợi nhuận.',
					'applicationCategory' => 'FinanceApplication',
					'operatingSystem'     => 'Windows (MetaTrader 4)',
					'inLanguage'          => 'vi-VN',
					'publisher'           => $org,
					'author'              => array( '@id' => $s . '/#person' ),
				),
			),
		);
	}

	/** Bài chủ đề bbPress -> DiscussionForumPosting (chỉ trên trang chủ đề). */
	function frogvu_eg_forum_topic() {
		if ( ! function_exists( 'bbp_is_single_topic' ) || ! bbp_is_single_topic() ) {
			return null;
		}
		$id = bbp_get_topic_id();
		if ( ! $id ) {
			return null;
		}
		$url    = bbp_get_topic_permalink( $id );
		$text   = wp_strip_all_tags( (string) bbp_get_topic_content( $id ) );
		$text   = trim( preg_replace( '/\s+/u', ' ', $text ) );
		$author = bbp_get_topic_author_id( $id );
		$node   = array(
			'@type'            => 'DiscussionForumPosting',
			'@id'              => $url . '#topic',
			'url'              => $url,
			'mainEntityOfPage' => $url,
			'headline'         => wp_strip_all_tags( bbp_get_topic_title( $id ) ),
			'text'             => function_exists( 'mb_substr' ) ? mb_substr( $text, 0, 1000 ) : substr( $text, 0, 1000 ),
			'datePublished'    => get_post_time( 'c', true, $id ),
			'dateModified'     => get_post_modified_time( 'c', true, $id ),
			'author'           => array(
				'@type' => 'Person',
				'name'  => $author ? bbp_get_user_display_name( $author ) : bbp_get_topic_author_display_name( $id ),
				'url'   => $author ? bbp_get_user_profile_url( $author ) : null,
			),
			'interactionStatistic' => array(
				'@type'                => 'InteractionCounter',
				'interactionType'      => 'https://schema.org/CommentAction',
				'userInteractionCount' => (int) bbp_get_topic_reply_count( $id, true ),
			),
			'isPartOf'         => array( '@id' => frogvu_eg_site() . '/#website' ),
			'inLanguage'       => 'vi-VN',
		);
		$forum = bbp_get_topic_forum_id( $id );
		if ( $forum ) {
			$node['isPartOf'] = array(
				'@type' => 'WebPage',
				'@id'   => bbp_get_forum_permalink( $forum ),
				'name'  => wp_strip_all_tags( bbp_get_forum_title( $forum ) ),
			);
		}
		if ( null === $node['author']['url'] ) {
			unset( $node['author']['url'] );
		}
		return $node;
	}

	function frogvu_eg_graph() {
		$s    = frogvu_eg_site();
		$d    = frogvu_eg_data();
		$path = frogvu_eg_path();
		$apps = frogvu_eg_apps();

		$person = array(
			'@type'         => 'Person',
			'@id'           => $s . '/#person',
			'name'          => 'Phùng Văn Vũ',
			'alternateName' => array( 'FrogVu', 'Frogvu', 'JRFrogVu', '@tradecungfrogvu' ),
			'url'           => $s . '/gioi-thieu/',
			'image'         => $d['logo'],
			'jobTitle'      => 'AI Developer, Crypto Security Researcher & Web Designer',
			'knowsAbout'    => array( 'Giao dịch vàng XAU/USD', 'Crypto', 'Bảo mật Bitcoin', 'Mật mã hậu lượng tử', 'SHA-256', 'Thiết kế website', 'AI', 'MetaTrader 4' ),
			'knowsLanguage' => 'vi',
			'homeLocation'  => array( '@type' => 'Place', 'address' => $d['address'] ),
			'worksFor'      => array( '@id' => $s . '/#organization' ),
			'sameAs'        => $d['same_as'],
		);

		$org = array(
			'@type'         => 'Organization',
			'@id'           => $s . '/#organization',
			'name'          => 'FrogVu',
			'alternateName' => array( 'Frogvu', 'frogvu.com', '@tradecungfrogvu' ),
			'url'           => $s . '/',
			'logo'          => array( '@type' => 'ImageObject', 'url' => $d['logo'] ),
			'image'         => $d['logo'],
			'description'   => 'FrogVu - Công cụ Trading XAUUSD & Crypto, Thiết kế Web AI, game Chùa Ếch và kiến thức bảo mật Crypto, Sông Công, Thái Nguyên.',
			'founder'       => array( '@id' => $s . '/#person' ),
			'address'       => $d['address'],
			'areaServed'    => 'VN',
			'contactPoint'  => array(
				'@type'             => 'ContactPoint',
				'telephone'         => $d['phone'],
				'contactType'       => 'customer service',
				'areaServed'        => 'VN',
				'availableLanguage' => array( 'vi' ),
			),
			'sameAs'        => $d['same_as'],
		);

		$service = array(
			'@type'              => 'ProfessionalService',
			'@id'                => $s . '/thiet-ke-web/#dich-vu',
			'name'               => 'FrogVu - Thiết kế Web AI Sông Công, Thái Nguyên',
			'description'        => 'Thiết kế website AI trọn gói cho cửa hàng và doanh nghiệp: chuẩn SEO, Google Maps, nút Zalo, video AI.',
			'url'                => $s . '/thiet-ke-web/',
			'image'              => $d['logo'],
			'telephone'          => $d['phone'],
			'priceRange'         => '4.900.000 ₫ - 15.900.000 ₫',
			'address'            => $d['address'],
			'areaServed'         => $d['area'],
			'founder'            => array( '@id' => $s . '/#person' ),
			'parentOrganization' => array( '@id' => $s . '/#organization' ),
		);

		// WebSite liệt kê các ứng dụng là một phần của site (node rút gọn, chi tiết nằm ở trang của từng app).
		$parts = array();
		foreach ( $apps as $app ) {
			$parts[] = array( '@id' => $app['@id'] );
		}
		$website = array(
			'@type'      => 'WebSite',
			'@id'        => $s . '/#website',
			'url'        => $s . '/',
			'name'       => 'FrogVu',
			'alternateName' => 'FrogVu - Công cụ Trading XAUUSD & Crypto, Thiết kế Web AI & Game',
			'inLanguage' => 'vi-VN',
			'publisher'  => array( '@id' => $s . '/#organization' ),
			'author'     => array( '@id' => $s . '/#person' ),
			'hasPart'    => $parts,
		);

		$graph = array( $person, $org, $service, $website );

		// Node SoftwareApplication đầy đủ chỉ xuất ở đúng trang của app đó (dữ liệu có cấu trúc phải mô tả
		// nội dung trang). Ở trang khác chỉ còn tham chiếu @id trong WebSite.hasPart, để Search Console
		// không báo hàng trăm mục "Ứng dụng phần mềm" thiếu trường.
		if ( isset( $apps[ $path ]['full'] ) ) {
			$node = $apps[ $path ];
			unset( $node['full'] );
			$graph[] = array_merge( $node, $apps[ $path ]['full'] );
		}

		$topic = frogvu_eg_forum_topic();
		if ( $topic ) {
			$graph[] = $topic;
		}

		return apply_filters( 'frogvu_eg_graph', $graph, $path );
	}

	function frogvu_eg_print() {
		static $done = false;
		if ( $done ) {
			return;
		}
		if ( is_admin() || is_feed() || is_robots() || is_trackback() || is_embed() || is_404() || is_search() ) {
			return;
		}
		if ( wp_doing_ajax() || wp_doing_cron() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
			return;
		}
		if ( ! apply_filters( 'frogvu_eg_enabled', true ) ) {
			return;
		}
		$done = true;

		$json = wp_json_encode(
			array( '@context' => 'https://schema.org', '@graph' => array_values( frogvu_eg_graph() ) ),
			JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP
		);
		if ( ! $json ) {
			return;
		}
		echo "\n<!-- frogvu-entity-graph 1.0.0 -->\n";
		echo '<script type="application/ld+json" id="frogvu-entity-graph" data-no-optimize="1" data-no-defer="1" data-no-minify="1">' . $json . "</script>\n"; // phpcs:ignore WordPress.Security.EscapeOutput -- JSON đã mã hóa, < > & thành \u003C \u003E \u0026.
	}

	add_action( 'wp_head', 'frogvu_eg_print', 5 );
}
