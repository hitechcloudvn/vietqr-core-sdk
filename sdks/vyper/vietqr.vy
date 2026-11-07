# @version ^0.3.7
# VietQR EVM Contract in Vyper

@external
@pure
def crc16(data: Bytes[1024]) -> uint256:
    crc: uint256 = 65535 # 0xFFFF
    for i in range(1024):
        if i >= len(data):
            break
        b: uint256 = convert(slice(data, i, 1), uint256)
        crc = (crc ^ (b << 8)) & 65535
        for j in range(8):
            if (crc & 32768) != 0:
                crc = ((crc << 1) ^ 4129) & 65535
            else:
                crc = (crc << 1) & 65535
    return crc
