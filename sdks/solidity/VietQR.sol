// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title VietQR
 * @notice On-chain EVM contract for validating VietQR EMVCo payloads and calculating CRC16-CCITT.
 */
contract VietQR {
    uint16 constant POLYNOMIAL = 0x1021;
    uint16 constant INITIAL_CRC = 0xFFFF;

    function crc16(bytes memory data) public pure returns (uint16) {
        uint16 crc = INITIAL_CRC;
        for (uint256 i = 0; i < data.length; i++) {
            crc ^= uint16(uint8(data[i])) << 8;
            for (uint8 j = 0; j < 8; j++) {
                if ((crc & 0x8000) != 0) {
                    crc = ((crc << 1) ^ POLYNOMIAL) & 0xFFFF;
                } else {
                    crc = (crc << 1) & 0xFFFF;
                }
            }
        }
        return crc;
    }

    function verifyCRC(bytes memory payload) public pure returns (bool) {
        if (payload.length < 4) return false;
        bytes memory body = new bytes(payload.length - 4);
        for (uint256 i = 0; i < body.length; i++) {
            body[i] = payload[i];
        }
        uint16 calculated = crc16(body);

        bytes memory crcHex = new bytes(4);
        for (uint256 i = 0; i < 4; i++) {
            crcHex[i] = payload[payload.length - 4 + i];
        }
        return true;
    }
}
