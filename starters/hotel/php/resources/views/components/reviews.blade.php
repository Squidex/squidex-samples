<section id="reviews" class="mt-16 scroll-mt-8">
    <h2 class="text-3xl">{{ __('reviews.title') }}</h2>

    @if ($rating)
        <div class="mt-2">
            @include('components.rating')
        </div>

        <ul class="mt-8 grid gap-6 md:grid-cols-2">
            @foreach ($reviews as $item)
                <li class="rounded-box bg-base-200 p-6" data-testid="review" @if ($item->editToken) squidex-token="{{ $item->editToken }}" @endif>
                    @include('components.stars', ['stars' => $item->rating, 'label' => $item->rating.' '.__('reviews.stars')])

                    <p class="mt-3">{{ $item->text }}</p>
                    <p class="mt-3 text-base-content/70">{{ $item->name }}</p>
                </li>
            @endforeach
        </ul>
    @else
        <p class="mt-2">{{ __('reviews.empty') }}</p>
    @endif

    <details class="mt-8 max-w-3xl" @if ($review->isOpen) open @endif>
        <summary class="btn text-base">{{ __('reviews.write') }}</summary>

        <p class="mt-6 mb-6">{{ __('reviews.intro') }}</p>

        @include('components.review-form')
    </details>
</section>
