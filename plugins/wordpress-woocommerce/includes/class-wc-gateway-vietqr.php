<?php
if (!defined('ABSPATH')) {
    exit;
}

class WC_Gateway_VietQR extends WC_Payment_Gateway
{
    public $bank_bin;
    public $account_number;
    public $account_name;
    public $template;
    public $memo_prefix;
    public $gateway_url;
    public $webhook_secret;
    public $order_status_success;

    public function __construct()
    {
        $this->id = 'vietqr';
        $this->icon = apply_filters('woocommerce_vietqr_icon', VIETQR_WC_PLUGIN_URL . 'assets/images/vietqr-logo.svg');
        $this->has_fields = false;
        $this->method_title = __('VietQR Payment Gateway', 'vietqr-woocommerce');
        $this->method_description = __('Thanh toán quét mã QR qua ứng dụng ngân hàng chuẩn NAPAS 247 và MoMo/ZaloPay.', 'vietqr-woocommerce');

        $this->init_form_fields();
        $this->init_settings();

        $this->title = $this->get_option('title', __('Chuyển khoản qua mã VietQR (NAPAS 247)', 'vietqr-woocommerce'));
        $this->description = $this->get_option('description', __('Quét mã QR bằng bất kỳ ứng dụng ngân hàng hoặc ví điện tử để thanh toán tức thì.', 'vietqr-woocommerce'));
        $this->bank_bin = $this->get_option('bank_bin', '970422');
        $this->account_number = $this->get_option('account_number', '');
        $this->account_name = $this->get_option('account_name', '');
        $this->template = $this->get_option('template', 'compact2');
        $this->memo_prefix = $this->get_option('memo_prefix', 'DH');
        $this->gateway_url = rtrim($this->get_option('gateway_url', 'https://vietqr-core-sdk.hitechcloud.vn'), '/');
        $this->webhook_secret = $this->get_option('webhook_secret', '');
        $this->order_status_success = $this->get_option('order_status_success', 'processing');

        add_action('woocommerce_update_options_payment_gateways_' . $this->id, [$this, 'process_admin_options']);
        add_action('woocommerce_receipt_' . $this->id, [$this, 'receipt_page']);
        add_action('woocommerce_thankyou_' . $this->id, [$this, 'thankyou_page']);
        add_action('woocommerce_api_wc_gateway_vietqr', [$this, 'webhook_handler']);
        add_action('wp_enqueue_scripts', [$this, 'payment_scripts']);
        add_action('wp_ajax_vietqr_check_order_status', [$this, 'ajax_check_order_status']);
        add_action('wp_ajax_nopriv_vietqr_check_order_status', [$this, 'ajax_check_order_status']);
    }

    public function init_form_fields()
    {
        $this->form_fields = [
            'enabled' => [
                'title' => __('Kích hoạt/Vô hiệu', 'vietqr-woocommerce'),
                'type' => 'checkbox',
                'label' => __('Bật cổng thanh toán VietQR', 'vietqr-woocommerce'),
                'default' => 'yes',
            ],
            'title' => [
                'title' => __('Tiêu đề phương thức', 'vietqr-woocommerce'),
                'type' => 'text',
                'description' => __('Tiêu đề hiển thị cho khách hàng lúc chọn phương thức thanh toán.', 'vietqr-woocommerce'),
                'default' => __('Chuyển khoản qua mã VietQR (NAPAS 247)', 'vietqr-woocommerce'),
                'desc_tip' => true,
            ],
            'description' => [
                'title' => __('Mô tả', 'vietqr-woocommerce'),
                'type' => 'textarea',
                'description' => __('Hướng dẫn hiển thị dưới phương thức thanh toán.', 'vietqr-woocommerce'),
                'default' => __('Quét mã QR bằng ứng dụng ngân hàng hoặc ví điện tử (VCB, MB, Techcombank, TPBank, MoMo...) để thanh toán.', 'vietqr-woocommerce'),
            ],
            'bank_bin' => [
                'title' => __('Ngân hàng thụ hưởng', 'vietqr-woocommerce'),
                'type' => 'select',
                'description' => __('Chọn ngân hàng của bạn hoặc nhập mã BIN.', 'vietqr-woocommerce'),
                'default' => '970422',
                'options' => [
                    '970422' => 'MB Bank (970422)',
                    '970436' => 'Vietcombank (970436)',
                    '970407' => 'Techcombank (970407)',
                    '970415' => 'VietinBank (970415)',
                    '970418' => 'BIDV (970418)',
                    '970423' => 'TPBank (970423)',
                    '970432' => 'VPBank (970432)',
                    '970416' => 'ACB (970416)',
                    '970405' => 'Agribank (970405)',
                    '970403' => 'Sacombank (970403)',
                    '970437' => 'HDBank (970437)',
                    '970443' => 'SHB (970443)',
                    '970441' => 'VIB (970441)',
                    '970448' => 'OCB (970448)',
                    '970428' => 'Nam A Bank (970428)',
                    '970431' => 'Eximbank (970431)',
                    '970454' => 'VietCapital Bank / Timo (970454)',
                    '971025' => 'Ví MoMo (971025)',
                    '971101' => 'Ví ZaloPay (971101)',
                ],
            ],
            'account_number' => [
                'title' => __('Số tài khoản thụ hưởng', 'vietqr-woocommerce'),
                'type' => 'text',
                'description' => __('Số tài khoản ngân hàng nhận tiền chuyển khoản.', 'vietqr-woocommerce'),
                'default' => '',
            ],
            'account_name' => [
                'title' => __('Tên chủ tài khoản', 'vietqr-woocommerce'),
                'type' => 'text',
                'description' => __('Tên chủ tài khoản thụ hưởng (viết hoa không dấu, ví dụ: NGUYEN VAN A).', 'vietqr-woocommerce'),
                'default' => '',
            ],
            'template' => [
                'title' => __('Mẫu thiết kế mã QR', 'vietqr-woocommerce'),
                'type' => 'select',
                'description' => __('Chọn kiểu hiển thị mã VietQR.', 'vietqr-woocommerce'),
                'default' => 'compact2',
                'options' => [
                    'compact2' => 'compact2 (Hiện đại, đầy đủ thông tin)',
                    'compact' => 'compact (Tối giản tinh gọn)',
                    'qr_only' => 'qr_only (Chỉ mã QR thuần)',
                    'print' => 'print (Mẫu in hóa đơn)',
                    'loax' => 'loax (Khung dọc)',
                    'vietqr_pro' => 'vietqr_pro (Doanh nghiệp)',
                    'payos' => 'payos (Giao diện thanh toán PayOS)',
                ],
            ],
            'memo_prefix' => [
                'title' => __('Tiền tố nội dung chuyển khoản', 'vietqr-woocommerce'),
                'type' => 'text',
                'description' => __('Tiền tố đứng trước số đơn hàng trong nội dung chuyển tiền (ví dụ: DH thì nội dung là DH12345).', 'vietqr-woocommerce'),
                'default' => 'DH',
            ],
            'gateway_url' => [
                'title' => __('Địa chỉ máy chủ VietQR Gateway', 'vietqr-woocommerce'),
                'type' => 'text',
                'description' => __('Địa chỉ máy chủ API VietQR (mặc định https://vietqr-core-sdk.hitechcloud.vn hoặc máy chủ tự host của bạn: http://localhost:8080).', 'vietqr-woocommerce'),
                'default' => 'https://vietqr-core-sdk.hitechcloud.vn',
            ],
            'webhook_secret' => [
                'title' => __('Mã bí mật Webhook (Secret Key)', 'vietqr-woocommerce'),
                'type' => 'password',
                'description' => __('Mã bảo mật dùng để xác thực các thông báo nhận tiền tự động gửi về webhook: ' . home_url('/?wc-api=wc_gateway_vietqr')),
                'default' => '',
            ],
            'order_status_success' => [
                'title' => __('Trạng thái đơn sau khi thanh toán', 'vietqr-woocommerce'),
                'type' => 'select',
                'description' => __('Trạng thái đơn hàng sau khi hệ thống xác nhận thanh toán thành công qua Webhook.', 'vietqr-woocommerce'),
                'default' => 'processing',
                'options' => [
                    'processing' => 'Đang xử lý (Processing)',
                    'completed' => 'Đã hoàn thành (Completed)',
                ],
            ],
        ];
    }

    public function process_payment($order_id)
    {
        $order = wc_get_order($order_id);
        return [
            'result' => 'success',
            'redirect' => $order->get_checkout_payment_url(true),
        ];
    }

    public function receipt_page($order_id)
    {
        echo $this->render_payment_screen($order_id);
    }

    public function thankyou_page($order_id)
    {
        $order = wc_get_order($order_id);
        if ($order && $order->needs_payment()) {
            echo $this->render_payment_screen($order_id);
        }
    }

    private function render_payment_screen($order_id)
    {
        $order = wc_get_order($order_id);
        if (!$order) return '';

        $amount = (int) $order->get_total();
        $memo = $this->memo_prefix . $order->get_id();
        $bin = $this->bank_bin;
        $acc = $this->account_number;
        $name = $this->account_name;
        $template = $this->template;

        // QuickLink URL
        $qr_url = "{$this->gateway_url}/image/{$bin}-{$acc}-{$template}.png?amount={$amount}&addInfo=" . rawurlencode($memo) . "&accountName=" . rawurlencode($name);

        ob_start();
        ?>
        <div class="vietqr-payment-wrapper" id="vietqrPaymentContainer" data-order-id="<?php echo esc_attr($order_id); ?>" data-ajax-url="<?php echo esc_url(admin_url('admin-ajax.php')); ?>">
            <div class="vietqr-card">
                <div class="vietqr-card-header">
                    <h3><?php _e('Thanh Toán Qua Mã VietQR (NAPAS 247)', 'vietqr-woocommerce'); ?></h3>
                    <p><?php _e('Mở ứng dụng ngân hàng bất kỳ để quét mã thanh toán chính xác số tiền bên dưới', 'vietqr-woocommerce'); ?></p>
                </div>

                <div class="vietqr-qr-container">
                    <img src="<?php echo esc_url($qr_url); ?>" alt="VietQR Payment Code" class="vietqr-qr-image" />
                </div>

                <div class="vietqr-details-table">
                    <div class="vietqr-row">
                        <span class="vietqr-label"><?php _e('Số tài khoản:', 'vietqr-woocommerce'); ?></span>
                        <span class="vietqr-value">
                            <strong><?php echo esc_html($acc); ?></strong>
                            <button type="button" class="vietqr-btn-copy" onclick="vietqrCopyText('<?php echo esc_js($acc); ?>')"><?php _e('Copy', 'vietqr-woocommerce'); ?></button>
                        </span>
                    </div>

                    <div class="vietqr-row">
                        <span class="vietqr-label"><?php _e('Chủ tài khoản:', 'vietqr-woocommerce'); ?></span>
                        <span class="vietqr-value"><?php echo esc_html($name); ?></span>
                    </div>

                    <div class="vietqr-row">
                        <span class="vietqr-label"><?php _e('Số tiền:', 'vietqr-woocommerce'); ?></span>
                        <span class="vietqr-value highlight">
                            <strong><?php echo wc_price($amount); ?></strong>
                            <button type="button" class="vietqr-btn-copy" onclick="vietqrCopyText('<?php echo esc_js($amount); ?>')"><?php _e('Copy', 'vietqr-woocommerce'); ?></button>
                        </span>
                    </div>

                    <div class="vietqr-row">
                        <span class="vietqr-label"><?php _e('Nội dung chuyển khoản:', 'vietqr-woocommerce'); ?></span>
                        <span class="vietqr-value memo-highlight">
                            <strong><?php echo esc_html($memo); ?></strong>
                            <button type="button" class="vietqr-btn-copy" onclick="vietqrCopyText('<?php echo esc_js($memo); ?>')"><?php _e('Copy', 'vietqr-woocommerce'); ?></button>
                        </span>
                    </div>
                </div>

                <div class="vietqr-alert">
                    <span>⚠️</span>
                    <span><?php _e('Vui lòng giữ nguyên nội dung chuyển khoản để hệ thống tự động kích hoạt đơn hàng trong 1-3 phút.', 'vietqr-woocommerce'); ?></span>
                </div>

                <div class="vietqr-status-indicator">
                    <div class="vietqr-spinner"></div>
                    <span id="vietqrStatusText"><?php _e('Đang chờ hệ thống ngân hàng ghi nhận thanh toán...', 'vietqr-woocommerce'); ?></span>
                </div>
            </div>
        </div>
        <?php
        return ob_get_clean();
    }

    public function payment_scripts()
    {
        if (is_checkout() || is_account_page()) {
            wp_enqueue_style('vietqr-wc-styles', VIETQR_WC_PLUGIN_URL . 'assets/css/vietqr.css', [], VIETQR_WC_VERSION);
            wp_enqueue_script('vietqr-wc-script', VIETQR_WC_PLUGIN_URL . 'assets/js/vietqr.js', ['jquery'], VIETQR_WC_VERSION, true);
        }
    }

    public function ajax_check_order_status()
    {
        $order_id = isset($_POST['order_id']) ? absint($_POST['order_id']) : 0;
        if (!$order_id) {
            wp_send_json_error(['message' => 'Invalid Order ID']);
        }

        $order = wc_get_order($order_id);
        if (!$order) {
            wp_send_json_error(['message' => 'Order not found']);
        }

        $status = $order->get_status();
        $is_paid = in_array($status, ['processing', 'completed']);

        wp_send_json_success([
            'status' => $status,
            'is_paid' => $is_paid,
            'redirect' => $is_paid ? $order->get_checkout_order_received_url() : null,
        ]);
    }

    public function webhook_handler()
    {
        $raw_body = file_get_contents('php://input');
        $headers = getallheaders();

        // Optional Secret Verification
        if (!empty($this->webhook_secret)) {
            $sig_header = isset($headers['X-VietQR-Signature']) ? $headers['X-VietQR-Signature'] : (isset($_GET['secret']) ? $_GET['secret'] : '');
            if ($sig_header !== $this->webhook_secret) {
                $computed = hash_hmac('sha256', $raw_body, $this->webhook_secret);
                if (!hash_equals($computed, $sig_header)) {
                    wp_send_json(['success' => false, 'message' => 'Invalid signature'], 401);
                    exit;
                }
            }
        }

        $data = json_decode($raw_body, true);
        if (!$data) {
            $data = $_POST;
        }

        // Support formats from Casso, Seva, PayOS, or direct VietQR Gateway
        $content = $data['description'] ?? $data['content'] ?? $data['memo'] ?? '';
        $amount = (float)($data['amount'] ?? 0);
        $trans_id = $data['transaction_id'] ?? $data['tid'] ?? $data['id'] ?? uniqid('tx_');

        if (empty($content)) {
            wp_send_json(['success' => false, 'message' => 'Missing transaction memo'], 400);
            exit;
        }

        // Extract order ID based on memo prefix
        $pattern = '/' . preg_quote($this->memo_prefix, '/') . '(\d+)/i';
        if (!preg_match($pattern, $content, $matches)) {
            wp_send_json(['success' => false, 'message' => 'Memo does not match order format'], 200);
            exit;
        }

        $order_id = absint($matches[1]);
        $order = wc_get_order($order_id);
        if (!$order) {
            wp_send_json(['success' => false, 'message' => 'Order not found'], 404);
            exit;
        }

        if ($order->is_paid()) {
            wp_send_json(['success' => true, 'message' => 'Order already paid'], 200);
            exit;
        }

        $order_total = (float)$order->get_total();
        if ($amount > 0 && $amount < $order_total) {
            $order->add_order_note(sprintf(__('VietQR: Nhận thanh toán thiếu %s (Cần: %s). Mã giao dịch: %s', 'vietqr-woocommerce'), wc_price($amount), wc_price($order_total), $trans_id));
            wp_send_json(['success' => false, 'message' => 'Partial payment received'], 200);
            exit;
        }

        // Mark as paid
        $order->payment_complete($trans_id);
        $order->add_order_note(sprintf(__('VietQR: Đã nhận thanh toán thành công %s qua ngân hàng. Mã giao dịch: %s', 'vietqr-woocommerce'), wc_price($amount), $trans_id));
        $order->update_status($this->order_status_success, __('Thanh toán hoàn tất qua cổng VietQR.', 'vietqr-woocommerce'));

        wp_send_json(['success' => true, 'message' => 'Order updated successfully'], 200);
        exit;
    }
}
