package VietQR;

use strict;
use warnings;
use Digest::SHA qw(hmac_sha512_hex);
use URI::Escape qw(uri_escape);

our $VERSION = '2.0.0';

sub crc16 {
    my ($data) = @_;
    my $crc = 0xFFFF;
    for my $b (unpack('C*', $data)) {
        $crc ^= ($b << 8);
        for (1..8) {
            if ($crc & 0x8000) {
                $crc = (($crc << 1) ^ 0x1021) & 0xFFFF;
            } else {
                $crc = ($crc << 1) & 0xFFFF;
            }
        }
    }
    return sprintf("%04X", $crc);
}

sub format_tlv {
    my ($tag, $val) = @_;
    return sprintf("%s%02d%s", $tag, length($val), $val);
}

sub quicklink {
    my (%args) = @_;
    my $bank = $args{bank_bin} || '';
    my $account = $args{account} || '';
    my $template = $args{template} || 'compact2';
    my $amount = $args{amount} || 0;
    my $memo = $args{memo} || '';
    my $name = $args{account_name} || '';
    my $base = $args{base_url} || '/image';
    my $format = lc($args{format} || 'png');

    $base =~ s/\/+$//;
    my $ext = ($format eq 'svg') ? '.svg' : '.png';
    my $slug = "$bank-$account-$template$ext";

    my @params;
    push @params, "amount=$amount" if $amount > 0;
    push @params, "addInfo=" . uri_escape($memo) if $memo ne '';
    push @params, "accountName=" . uri_escape($name) if $name ne '';

    my $query = @params ? '?' . join('&', @params) : '';
    return "$base/$slug$query";
}

1;
