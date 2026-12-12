<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],


    'google' => [
        // Optional HTML-tag verification for Search Console (DNS TXT verification needs no value here).
        'site_verification' => env('GOOGLE_SITE_VERIFICATION'),
    ],

    'paystack' => [
        'secret_key' => env('PAYSTACK_SECRET_KEY'),
        // Paystack signs webhooks with the secret key itself. Set this only to override that.
        'webhook_secret' => env('PAYSTACK_WEBHOOK_SECRET'),
        // Payment options shown at checkout, comma separated (card, bank, ussd, qr, mobile_money, bank_transfer). Empty = everything enabled on the dashboard.
        'channels' => array_values(array_filter(array_map('trim', explode(',', (string) env('PAYSTACK_CHANNELS', ''))))),
        'base_url' => env('PAYSTACK_BASE_URL', 'https://api.paystack.co'),
    ],

];
