<?php

/**
 * Quran audio. One small file per verse: {base}/{folder}/{SSS}{AAA}.mp3 (surah and verse, three digits each).
 * The reciters are listed here, not in the code: add, remove or reorder them freely.
 * QURAN_AUDIO_BASE can point at our own storage later, if the rights holders allow us to host the recordings.
 */
return [
    'audio' => [
        'base' => env('QURAN_AUDIO_BASE', 'https://everyayah.com/data'),
        'reciters' => [
            ['key' => 'husary-teaching', 'name' => 'Al-Husary, teaching recitation', 'about' => 'The teaching recitation, made for learners.', 'folder' => 'Husary_Muallim_128kbps'],
            ['key' => 'minshawi', 'name' => 'Al-Minshawi, murattal', 'about' => 'Calm and steady.', 'folder' => 'Minshawy_Murattal_128kbps'],
            ['key' => 'minshawi-mujawwad', 'name' => 'Al-Minshawi, mujawwad', 'about' => 'Slower and more melodic.', 'folder' => 'Minshawy_Mujawwad_192kbps'],
        ],
    ],
];
