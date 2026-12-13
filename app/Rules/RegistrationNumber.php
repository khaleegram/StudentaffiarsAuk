<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/** AUK registration numbers look like AUK/CSC/24/0001: three letters, three letters, two digits, four digits. */
class RegistrationNumber implements ValidationRule
{
    public const PATTERN = '#^[A-Z]{3}/[A-Z]{3}/\d{2}/\d{4}$#';

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || ! preg_match(self::PATTERN, $value)) {
            $fail('Write the registration number like AUK/CSC/24/0001.');
        }
    }

    public static function clean(mixed $value): ?string
    {
        return is_string($value) && trim($value) !== '' ? strtoupper(preg_replace('/\s+/', '', $value)) : null;
    }
}
