:- module(vietqr, [crc16/2, quicklink/7]).

crc16(Str, Hex) :-
    string_codes(Str, Codes),
    foldl(crc_byte, Codes, 0xFFFF, CrcVal),
    format(atom(Hex), '~|~`0t~16R~4+', [CrcVal]).

crc_byte(B, Acc, Out) :-
    C1 is (Acc xor (B << 8)) /\ 0xFFFF,
    foldl(step_bit, [1,2,3,4,5,6,7,8], C1, Out).

step_bit(_, C, Out) :-
    (   (C /\ 0x8000) =\= 0
    ->  Out is ((C << 1) xor 0x1021) /\ 0xFFFF
    ;   Out is (C << 1) /\ 0xFFFF
    ).

quicklink(BaseUrl, BankBin, Account, Template, Amount, Format, Url) :-
    (Format == svg -> Ext = '.svg' ; Ext = '.png'),
    format(atom(Slug), '~w-~w-~w~w', [BankBin, Account, Template, Ext]),
    (   Amount > 0
    ->  format(atom(Url), '~w/~w?amount=~w', [BaseUrl, Slug, Amount])
    ;   format(atom(Url), '~w/~w', [BaseUrl, Slug])
    ).
