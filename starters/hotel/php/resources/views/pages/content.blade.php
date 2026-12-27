@extends('layout')

@section('content')
    <div @if ($page->editToken) squidex-token="{{ $page->editToken }}" @endif>
        @if ($site->path)
            <h1 class="mb-10 text-4xl md:text-5xl">{{ $page->title }}</h1>
        @endif

        @include('components.sections', ['sections' => $page->sections])
    </div>
@endsection
