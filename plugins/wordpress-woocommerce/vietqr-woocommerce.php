<?php
/**
 * Plugin Name: VietQR Payment Gateway for WooCommerce
 * Plugin URI: https://github.com/hitechcloud-vietnam/vietqr-core-sdk
 * Description: Cổng thanh toán tự động VietQR chuẩn EMVCo / NAPAS 247 cho WooCommerce. Hỗ trợ hiển thị mã QR theo đơn hàng, nút mở app ngân hàng di động (DeepLinks) và Webhook xác nhận tự động.
 * Version: 2.0.0
 * Author: HiTechCloud Vietnam
 * Author URI: https://hitechcloud.vn
 * License: MIT
 * Text Domain: vietqr-woocommerce
 * Domain Path: /languages
 */

if (!defined('ABSPATH')) {
    exit;
}

define('VIETQR_WC_VERSION', '2.0.0');
define('VIETQR_WC_PLUGIN_DIR', plugin_dir_path(__FILE__));
define('VIETQR_WC_PLUGIN_URL', plugin_dir_url(__FILE__));

// Check if WooCommerce is installed and active
function vietqr_wc_check_woocommerce_active() {
    return in_array('woocommerce/woocommerce.php', apply_filters('active_plugins', get_option('active_plugins')));
}

add_action('plugins_loaded', 'vietqr_wc_init_gateway', 11);

function vietqr_wc_init_gateway() {
    if (!class_exists('WC_Payment_Gateway')) {
        return;
    }

    require_once VIETQR_WC_PLUGIN_DIR . 'includes/class-wc-gateway-vietqr.php';

    add_filter('woocommerce_payment_gateways', 'vietqr_wc_add_gateway_class');
}

function vietqr_wc_add_gateway_class($gateways) {
    $gateways[] = 'WC_Gateway_VietQR';
    return $gateways;
}

// Add settings link on plugin page
add_filter('plugin_action_links_' . plugin_basename(__FILE__), 'vietqr_wc_action_links');

function vietqr_wc_action_links($links) {
    $settings_link = '<a href="' . admin_url('admin.php?page=wc-settings&tab=checkout&section=vietqr') . '">' . __('Cấu hình', 'vietqr-woocommerce') . '</a>';
    array_unshift($links, $settings_link);
    return $links;
}
