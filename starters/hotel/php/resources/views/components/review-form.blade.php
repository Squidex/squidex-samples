@php($hasNameError = in_array('name', $review->errors))
@php($hasTextError = in_array('text', $review->errors))
@if ($review->isSent)
    <p role="status" class="alert alert-success text-base">{{ __('reviews.success') }}</p>
@else
    {{-- The website has no login, therefore the form does not need a token and the page can be cached. --}}
    <form method="post" action="/{{ $site->locale }}{{ $site->path }}?form=review#reviews" novalidate class="grid gap-5">
        <label class="block">
            <span class="mb-1 block">{{ __('reviews.name') }}</span>

            <input
                name="name"
                value="{{ $review->name }}"
                required
                autocomplete="name"
                maxlength="100"
                @if ($hasNameError) aria-invalid="true" aria-describedby="review-name-error" @endif
                class="input input-lg w-full text-base @if ($hasNameError) input-error @endif"
            />

            @if ($hasNameError)
                <span id="review-name-error" class="mt-1 block text-base text-error">{{ __('reviews.errors.name') }}</span>
            @endif
        </label>

        <fieldset>
            <legend class="mb-1">{{ __('reviews.rating') }}</legend>

            <div class="rating rating-lg">
                <input type="radio" name="rating" value="" @if (! $review->rating) checked @endif aria-hidden="true" class="rating-hidden" />

                @foreach (['1', '2', '3', '4', '5'] as $value)
                    <input type="radio" name="rating" value="{{ $value }}" @if ($review->rating === $value) checked @endif aria-label="{{ $value }} {{ __('reviews.stars') }}" class="mask mask-star-2 bg-warning" />
                @endforeach
            </div>

            @if (in_array('rating', $review->errors))
                <span class="mt-1 block text-base text-error">{{ __('reviews.errors.rating') }}</span>
            @endif
        </fieldset>

        <label class="block">
            <span class="mb-1 block">{{ __('reviews.text') }}</span>

            <textarea
                name="text"
                rows="4"
                required
                maxlength="1000"
                @if ($hasTextError) aria-invalid="true" aria-describedby="review-text-error" @endif
                class="textarea textarea-lg w-full text-base @if ($hasTextError) textarea-error @endif"
            >{{ $review->text }}</textarea>

            @if ($hasTextError)
                <span id="review-text-error" class="mt-1 block text-base text-error">{{ __('reviews.errors.text') }}</span>
            @endif
        </label>

        <input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="hidden" />

        @if ($review->hasFailed)
            <p role="alert" class="alert alert-error text-base">{{ __('reviews.failed') }}</p>
        @endif

        <button type="submit" class="btn btn-primary btn-lg justify-self-start text-base">{{ __('reviews.send') }}</button>
    </form>
@endif
