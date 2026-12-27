<?php

namespace App\Http\Controllers;

use App\Content\ChangeStream;
use App\Preview;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PreviewController
{
    /** Squidex opens this address when an editor clicks the preview button. */
    public function start(Request $request): RedirectResponse
    {
        abort_unless(hash_equals(config('website.preview_secret'), $request->string('secret')->value()), 401);

        $isSecure = str_starts_with(config('website.url'), 'https://');

        return $this->redirect($request)->withCookie(cookie(Preview::COOKIE, Preview::token(), secure: $isSecure, sameSite: 'lax'));
    }

    public function exit(Request $request): RedirectResponse
    {
        return $this->redirect($request)->withoutCookie(Preview::COOKIE);
    }

    /** Forwards changes from Squidex to the browser, so that the client secret stays on the server. */
    public function live(Request $request, ChangeStream $changes): StreamedResponse
    {
        abort_unless(Preview::isActive($request), 401);

        return response()->stream($changes->send(...), headers: [
            'Cache-Control' => 'no-store',
            'Content-Type' => 'text/event-stream',
        ]);
    }

    private function redirect(Request $request): RedirectResponse
    {
        $path = $request->string('path')->value();

        // Only redirect to our own pages. Browsers treat "//host" and "/\host" as other websites.
        if (! preg_match('~^/(?![/\\\\])[^\x00-\x1f]*$~', $path)) {
            $path = '/';
        }

        return redirect($path);
    }
}
