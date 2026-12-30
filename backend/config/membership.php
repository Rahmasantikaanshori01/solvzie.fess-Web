<?php

return [
    'default_plan' => 'FREE',

    'plans' => [
        'FREE' => [
            'code' => 'FREE',
            'name' => 'Free',
            'price' => 0,
            'duration_days' => null,
            'purchasable' => false,
        ],
        'WEEK' => [
            'code' => 'WEEK',
            'name' => 'Week',
            'price' => 10000,
            'duration_days' => 7,
            'purchasable' => true,
        ],
        'MONTH' => [
            'code' => 'MONTH',
            'name' => 'Month',
            'price' => 35000,
            'duration_days' => 30,
            'purchasable' => true,
        ],
    ],

    'payment_methods' => [
        'bank',
        'qris',
    ],

    'order_statuses' => [
        'pending',
        'approved',
        'rejected',
    ],

    'templates' => [
        'free_patterns' => [
            'polkadot',
            'stripes',
            'clouds',
        ],
        'premium_patterns' => [
            'gingham',
            'stars',
            'confetti',
            'pastelRainbow',
            'gridPaper',
            'waves',
        ],
    ],
];
