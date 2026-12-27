<?php

namespace App;

use Illuminate\Http\Request;

final class Preview
{
    public const COOKIE = 'preview';

    public static function isActive(Request $request): bool
    {
        return hash_equals(self::token(), (string) $request->cookie(self::COOKIE));
    }

    /** Nobody can create the value of the cookie without the secret. */
    public static function token(): string
    {
        return hash_hmac('sha256', self::COOKIE, config('website.preview_secret'));
    }
}
