#import "VietQR.h"

@implementation VietQR

+ (uint16_t)crc16:(NSData *)data {
    const uint8_t *bytes = (const uint8_t *)[data bytes];
    NSUInteger length = [data length];
    uint16_t crc = 0xFFFF;

    for (NSUInteger i = 0; i < length; i++) {
        crc ^= ((uint16_t)bytes[i] << 8);
        for (int j = 0; j < 8; j++) {
            if (crc & 0x8000) {
                crc = ((crc << 1) ^ 0x1021) & 0xFFFF;
            } else {
                crc = (crc << 1) & 0xFFFF;
            }
        }
    }
    return crc;
}

+ (NSString *)crc16Hex:(NSString *)string {
    NSData *data = [string dataUsingEncoding:NSUTF8StringEncoding];
    uint16_t crc = [self crc16:data];
    return [NSString stringWithFormat:@"%04X", crc];
}

+ (NSString *)quicklinkWithBank:(NSString *)bankBin
                        account:(NSString *)account
                       template:(NSString *)templateName
                         amount:(uint64_t)amount
                           memo:(NSString *)memo
                         format:(NSString *)format
                        baseUrl:(NSString *)baseUrl {
    NSString *base = [baseUrl stringByTrimmingCharactersInSet:[NSCharacterSet characterSetWithCharactersInString:@"/"]];
    if (base.length == 0) base = @"/image";
    NSString *ext = [format.lowercaseString isEqualToString:@"svg"] ? @".svg" : @".png";
    NSString *slug = [NSString stringWithFormat:@"%@-%@-%@%@", bankBin, account, templateName ?: @"compact2", ext];

    NSMutableArray *params = [NSMutableArray array];
    if (amount > 0) [params addObject:[NSString stringWithFormat:@"amount=%llu", amount]];
    if (memo.length > 0) {
        NSString *encoded = [memo stringByAddingPercentEncodingWithAllowedCharacters:[NSCharacterSet URLQueryAllowedCharacterSet]];
        [params addObject:[NSString stringWithFormat:@"addInfo=%@", encoded]];
    }

    NSString *query = params.count > 0 ? [NSString stringWithFormat:@"?%@", [params componentsJoinedByString:@"&"]] : @"";
    return [NSString stringWithFormat:@"%@/%@%@", base, slug, query];
}

@end
