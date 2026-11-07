<?php

namespace VietQR\Laravel;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Blade;

class VietQRServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->mergeConfigFrom(
            __DIR__ . '/../../config/vietqr.php',
            'vietqr'
        );

        $this->app->singleton('vietqr', function ($app) {
            $config = $app['config']->get('vietqr', []);
            return new VietQRManager($config);
        });

        $this->app->alias('vietqr', VietQRManager::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        if ($this->app->runningInConsole()) {
            $this->publishes([
                __DIR__ . '/../../config/vietqr.php' => function_exists('config_path')
                    ? config_path('vietqr.php')
                    : $this->app->basePath('config/vietqr.php'),
            ], 'vietqr-config');
        }

        // Blade Directive: @vietqr($bank, $account, $amount, $memo, $accountName, $template)
        if (class_exists(Blade::class)) {
            Blade::directive('vietqr', function ($expression) {
                return "<?php echo \\VietQR\\Laravel\\Facades\\VietQR::quicklink($expression); ?>";
            });
        }
    }
}
