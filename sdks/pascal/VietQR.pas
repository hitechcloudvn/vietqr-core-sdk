unit VietQR;

{$IFDEF FPC}
  {$MODE OBJFPC}{$H+}
{$ENDIF}

interface

uses
  SysUtils;

function VietQRCrc16(const S: string): Word;
function VietQRFormatTLV(const Tag, Value: string): string;
function VietQRQuickLink(const BankBin, Account: string; const Template: string = 'compact2'; Amount: Int64 = 0; const Memo: string = ''; const BaseUrl: string = '/image'; const Format: string = 'png'): string;

implementation

function VietQRCrc16(const S: string): Word;
var
  I, J: Integer;
  B: Byte;
  Crc: Word;
begin
  Crc := $FFFF;
  for I := 1 to Length(S) do
  begin
    B := Byte(S[I]);
    Crc := Crc xor (Word(B) shl 8);
    for J := 1 to 8 do
    begin
      if (Crc and $8000) <> 0 then
        Crc := ((Crc shl 1) xor $1021) and $FFFF
      else
        Crc := (Crc shl 1) and $FFFF;
    end;
  end;
  Result := Crc;
end;

function VietQRFormatTLV(const Tag, Value: string): string;
begin
  Result := Format('%s%0.2d%s', [Tag, Length(Value), Value]);
end;

function VietQRQuickLink(const BankBin, Account: string; const Template: string = 'compact2'; Amount: Int64 = 0; const Memo: string = ''; const BaseUrl: string = '/image'; const Format: string = 'png'): string;
var
  Ext, Slug, Base, Query: string;
begin
  if LowerCase(Format) = 'svg' then
    Ext := '.svg'
  else
    Ext := '.png';

  Base := BaseUrl;
  while (Length(Base) > 0) and (Base[Length(Base)] = '/') do
    Delete(Base, Length(Base), 1);

  Slug := Format('%s-%s-%s%s', [BankBin, Account, Template, Ext]);
  Query := '';
  if Amount > 0 then
    Query := Format('?amount=%d', [Amount]);
  if Length(Memo) > 0 then
  begin
    if Length(Query) > 0 then
      Query := Query + '&addInfo=' + Memo
    else
      Query := '?addInfo=' + Memo;
  end;

  Result := Base + '/' + Slug + Query;
end;

end.
