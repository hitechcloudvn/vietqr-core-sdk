module vietqr;

import std.format : format;
import std.string : stripRight;
import std.uni : toLower;

ushort crc16(const(char)[] data) pure nothrow @nogc {
    ushort crc = 0xFFFF;
    foreach (c; data) {
        crc ^= (cast(ushort) c) << 8;
        foreach (_; 0 .. 8) {
            if ((crc & 0x8000) != 0) {
                crc = ((crc << 1) ^ 0x1021) & 0xFFFF;
            } else {
                crc = (crc << 1) & 0xFFFF;
            }
        }
    }
    return crc;
}

string formatTlv(string tag, string val) {
    return format("%s%02d%s", tag, val.length, val);
}

string quicklink(string bankBin, string account, string templateName = "compact2", ulong amount = 0, string memo = "", string baseUrl = "/image", string fmt = "png") {
    string ext = toLower(fmt) == "svg" ? ".svg" : ".png";
    string base = stripRight(baseUrl, "/");
    string slug = format("%s-%s-%s%s", bankBin, account, templateName, ext);
    if (amount > 0 && memo.length > 0) {
        return format("%s/%s?amount=%d&addInfo=%s", base, slug, amount, memo);
    } else if (amount > 0) {
        return format("%s/%s?amount=%d", base, slug, amount);
    } else if (memo.length > 0) {
        return format("%s/%s?addInfo=%s", base, slug, memo);
    }
    return format("%s/%s", base, slug);
}
