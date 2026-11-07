const std = @import("std");

pub fn crc16(data: []const u8) u16 {
    var crc: u16 = 0xFFFF;
    for (data) |b| {
        crc ^= (@as(u16, b) << 8);
        var bit: u8 = 0;
        while (bit < 8) : (bit += 1) {
            if ((crc & 0x8000) != 0) {
                crc = ((crc << 1) ^ 0x1021) & 0xFFFF;
            } else {
                crc = (crc << 1) & 0xFFFF;
            }
        }
    }
    return crc;
}

pub fn formatQuickLink(
    allocator: std.mem.Allocator,
    base_url: []const u8,
    bank_bin: []const u8,
    account: []const u8,
    template: []const u8,
    format: []const u8,
    amount: u64,
) ![]u8 {
    const is_svg = std.mem.eql(u8, format, "svg");
    const ext = if (is_svg) ".svg" else ".png";

    if (amount > 0) {
        return try std.fmt.allocPrint(allocator, "{s}/{s}-{s}-{s}{s}?amount={d}", .{
            base_url, bank_bin, account, template, ext, amount
        });
    } else {
        return try std.fmt.allocPrint(allocator, "{s}/{s}-{s}-{s}{s}", .{
            base_url, bank_bin, account, template, ext
        });
    }
}
