@extends('layout')

@section('content')
    <h1 class="text-4xl md:text-5xl">{{ __('notFound.title') }}</h1>
    <p class="mt-4 text-xl">{{ __('notFound.text') }}</p>
    <a href="/{{ $site->locale }}" class="btn btn-primary mt-8 text-base">{{ __('notFound.link') }}</a>
@endsection
