-module(vietqr).
-export([crc16/1, format_tlv/2, quicklink/3, quicklink/7]).

crc16(Bin) when is_binary(Bin) ->
    crc16(Bin, 16#FFFF).

crc16(<<>>, Crc) ->
    Crc band 16#FFFF;
crc16(<<B, Rest/binary>>, Crc) ->
    C1 = (Crc bxor (B bsl 8)) band 16#FFFF,
    C2 = step_bits(8, C1),
    crc16(Rest, C2).

step_bits(0, C) -> C band 16#FFFF;
step_bits(N, C) ->
    NewC = case (C band 16#8000) of
        0 -> (C bsl 1) band 16#FFFF;
        _ -> ((C bsl 1) bxor 16#1021) band 16#FFFF
    end,
    step_bits(N - 1, NewC).

format_tlv(Tag, Val) ->
    Len = byte_size(Val),
    io_lib:format("~s~2..0B~s", [Tag, Len, Val]).

quicklink(BankBin, Account, Template) ->
    quicklink(BankBin, Account, Template, 0, "", "/image", "png").

quicklink(BankBin, Account, Template, Amount, Memo, BaseUrl, Format) ->
    Ext = case Format of
        "svg" -> ".svg";
        _ -> ".png"
    end,
    Slug = io_lib:format("~s-~s-~s~s", [BankBin, Account, Template, Ext]),
    Query = case {Amount > 0, Memo =/= ""} of
        {true, true} -> io_lib:format("?amount=~B&addInfo=~s", [Amount, http_uri:encode(Memo)]);
        {true, false} -> io_lib:format("?amount=~B", [Amount]);
        {false, true} -> io_lib:format("?addInfo=~s", [http_uri:encode(Memo)]);
        _ -> ""
    end,
    lists:flatten(io_lib:format("~s/~s~s", [BaseUrl, Slug, Query])).
