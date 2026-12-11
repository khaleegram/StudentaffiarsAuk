<?php

namespace App\Enums;

enum Role: string
{
    case Student = 'student';
    case Leader = 'leader';
    case Coordinator = 'coordinator';
    case Admin = 'admin';
}
