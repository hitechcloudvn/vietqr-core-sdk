#import <Foundation/Foundation.h>

@interface VietQR : NSObject

+ (uint16_t)crc16:(NSData *)data;
+ (NSString *)crc16Hex:(NSString *)string;
+ (NSString *)quicklinkWithBank:(NSString *)bankBin
                        account:(NSString *)account
                       template:(NSString *)templateName
                         amount:(uint64_t)amount
                           memo:(NSString *)memo
                         format:(NSString *)format
                        baseUrl:(NSString *)baseUrl;

@end
