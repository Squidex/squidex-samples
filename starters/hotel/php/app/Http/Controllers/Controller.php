<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\Response;

abstract class Controller
{
    /** @param  array<string, mixed>  $data */
    protected function page(string $view, string $title, ?string $description = null, ?string $image = null, array $data = []): Response
    {
        return response()->view("pages.$view", [
            'description' => $description,
            'image' => $image,
            'isNotFound' => false,
            'title' => $title,
            ...$data,
        ]);
    }

    protected function getOption(Request $request, string $name, array $options): string
    {
        $value = $this->getText($request, $name);

        return in_array($value, array_map(strval(...), $options), true) ? $value : '';
    }

    protected function getText(Request $request, string $name): string
    {
        // The value is an array when the address contains brackets.
        $value = $request->query($name);

        return is_string($value) ? $value : '';
    }
}
