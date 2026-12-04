<?php
/**
 * Plugin Name: Frogvu links
 * Description: Thanh liên kết Thiết kế web / Giới thiệu / Liên hệ / Chính sách ở cuối mọi trang WordPress, và thẻ mô tả cho trang chủ. Xoá file này là gỡ.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

add_action( 'wp_head', function () {
	if ( ! is_front_page() ) { return; }
	echo "\n" . '<meta name="description" content="frogvu.com: thiết kế website giá rẻ cho cửa hàng tại Thái Nguyên, công cụ tính lot XAU/USD, kiến thức Crypto và AI dễ hiểu, nghe nhạc và video AI từ kênh @tradecungfrogvu.">' . "\n";
	echo '<meta property="og:description" content="Thiết kế website giá rẻ, công cụ tài chính, kiến thức Crypto và AI từ kênh @tradecungfrogvu.">' . "\n";
}, 1 );

add_action( 'wp_footer', function () {
	$links = array(
		'/thiet-ke-web/'        => 'Thiết kế web từ 1.990.000đ',
		'/kien-thuc-bao-mat/'   => 'Kiến thức',
		'/gioi-thieu/'          => 'Giới thiệu',
		'/lien-he/'             => 'Liên hệ',
		'/chinh-sach-bao-mat/'  => 'Chính sách bảo mật',
		'/dieu-khoan-su-dung/'  => 'Điều khoản',
	);
	echo '<nav aria-label="Liên kết frogvu" style="clear:both;background:#0b1a2b;color:#cfe0f2;padding:16px;text-align:center;font:14px/1.9 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif">';
	$out = array();
	foreach ( $links as $href => $label ) {
		$style = '/thiet-ke-web/' === $href ? 'color:#3fe0a8;font-weight:700' : 'color:#cfe0f2';
		$out[] = '<a href="' . esc_url( home_url( $href ) ) . '" style="' . $style . ';text-decoration:none;margin:0 6px;white-space:nowrap">' . esc_html( $label ) . '</a>';
	}
	echo implode( ' · ', $out );
	echo '</nav>';
}, 5 );
