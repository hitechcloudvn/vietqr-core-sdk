<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Default Bank BIN or Code
    |--------------------------------------------------------------------------
    |
    | Beneficiary bank BIN or Short Name (e.g., '970422' or 'MB', '970436' or 'VCB')
    |
    */
    'default_bank' => env('VIETQR_DEFAULT_BANK', '970422'),

    /*
    |--------------------------------------------------------------------------
    | Default Account Number
    |--------------------------------------------------------------------------
    |
    | Beneficiary account number or card number.
    |
    */
    'default_account' => env('VIETQR_DEFAULT_ACCOUNT', ''),

    /*
    |--------------------------------------------------------------------------
    | Default Account Name
    |--------------------------------------------------------------------------
    |
    | Beneficiary account holder name (uppercase, unaccented, e.g. NGUYEN VAN A).
    |
    */
    'default_account_name' => env('VIETQR_DEFAULT_ACCOUNT_NAME', ''),

    /*
    |--------------------------------------------------------------------------
    | Default QuickLink Visual Template
    |--------------------------------------------------------------------------
    |
    | Supported templates: 'compact', 'compact2', 'qr_only', 'standee', 'sepay'
    |
    */
    'default_template' => env('VIETQR_DEFAULT_TEMPLATE', 'compact2'),

    /*
    |--------------------------------------------------------------------------
    | Self-Hosted Gateway Domain
    |--------------------------------------------------------------------------
    |
    | Base URL of your private self-hosted VietQR Gateway server (PaaS / SaaS).
    | If empty, defaults to https://vietqr.net
    |
    */
    'gateway_url' => env('VIETQR_GATEWAY_URL', 'https://vietqr.net'),
];
