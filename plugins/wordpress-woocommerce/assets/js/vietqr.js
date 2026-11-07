function vietqrCopyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function() {
      alert('Đã sao chép: ' + text);
    });
  } else {
    var temp = document.createElement('textarea');
    temp.value = text;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    document.body.removeChild(temp);
    alert('Đã sao chép: ' + text);
  }
}

jQuery(document).ready(function($) {
  var container = $('#vietqrPaymentContainer');
  if (!container.length) return;

  var orderId = container.data('order-id');
  var ajaxUrl = container.data('ajax-url');
  if (!orderId || !ajaxUrl) return;

  // Poll order status every 3 seconds
  var pollInterval = setInterval(function() {
    $.ajax({
      url: ajaxUrl,
      type: 'POST',
      data: {
        action: 'vietqr_check_order_status',
        order_id: orderId
      },
      success: function(res) {
        if (res && res.success && res.data.is_paid) {
          clearInterval(pollInterval);
          $('#vietqrStatusText').text('Thanh toán thành công! Đang chuyển hướng...');
          if (res.data.redirect) {
            window.location.href = res.data.redirect;
          } else {
            window.location.reload();
          }
        }
      }
    });
  }, 3000);
});
