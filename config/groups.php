<?php

/**
 * Which add-ons a club is offered on its Set up screen, by the kind of club it is.
 * null means everything. A tool a club already has switched on is always still shown.
 * Edit this list to change what each kind of club is offered; no code changes needed.
 * Tools: levels, meetings, attendance, details, questions, quran.
 */
return [
    'club_tools' => [
        'general' => null,
        'academic' => null,
        'sports' => ['levels', 'meetings', 'attendance', 'details', 'questions'],
        'arts' => ['meetings', 'attendance', 'details', 'questions'],
        'tech' => ['meetings', 'attendance', 'details', 'questions'],
        'community' => ['meetings', 'attendance', 'details', 'questions'],
        'social' => ['meetings', 'attendance', 'details', 'questions'],
    ],
];
