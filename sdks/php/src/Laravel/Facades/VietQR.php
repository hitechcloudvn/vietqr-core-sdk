<?php

namespace VietQR\Laravel\Facades;

/**
 * @method static string generate(?string $bank = null, ?string $account = null, ?int $amount = null, ?string $memo = null, ?string $accountName = null, string $serviceType = \VietQR\VietQR::SERVICE_ACCOUNT)
 * @method static string quicklink(?string $bank = null, ?string $account = null, ?int $amount = null, ?string $memo = null, ?string $accountName = null, ?string $template = null, ?string $domain = null)
 * @method static \VietQR\Deeplink deeplink(?string $bank = null, ?string $account = null, ?int $amount = null, ?string $memo = null)
 * @method static array|null bank(string $identifier)
 * @method static array allBanks()
 * @method static array|null parse(string $payload)
 *
 * @see \VietQR\Laravel\VietQRManager
 */
class VietQR
{
    /**
     * Get the registered name of the component in Laravel Container.
     */
    protected static function getFacadeAccessor(): string
    {
        return 'vietqr';
    }

    /**
     * Handle dynamic static calls to the container instance.
     */
    public static function __callStatic(string $method, array $args)
    {
        if (class_exists('Illuminate\Support\Facades\Facade')) {
            $instance = app('vietqr');
            return $instance->$method(...$args);
        }

        // Fallback when executed outside Laravel container
        $manager = new \VietQR\Laravel\VietQRManager();
        return $manager->$method(...$args);
    }
}
