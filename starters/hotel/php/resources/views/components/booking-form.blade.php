@if ($booking->isSent)
    <p role="status" class="alert alert-success text-base">{{ __('booking.success') }}</p>
@else
    {{-- The website has no login, therefore the form does not need a token and the page can be cached. --}}
    <form method="post" action="/{{ $site->locale }}{{ $site->path }}#booking" novalidate class="grid gap-5 sm:grid-cols-2">
        @foreach ($booking->fields as $field)
            <label class="block">
                <span class="mb-1 block">{{ __('booking.'.$field->name) }}</span>

                <input
                    name="{{ $field->name }}"
                    type="{{ $field->type }}"
                    value="{{ $field->value }}"
                    required
                    @if ($field->name === 'name') autocomplete="name" maxlength="100" @endif
                    @if ($field->name === 'email') autocomplete="email" @endif
                    @if ($field->name === 'guests') min="1" max="8" @endif
                    @if ($field->hasError) aria-invalid="true" aria-describedby="{{ $field->name }}-error" @endif
                    class="input input-lg w-full text-base @if ($field->hasError) input-error @endif"
                />

                @if ($field->hasError)
                    <span id="{{ $field->name }}-error" class="mt-1 block text-base text-error">{{ __('booking.errors.'.$field->name) }}</span>
                @endif
            </label>
        @endforeach

        <label class="block sm:col-span-2">
            <span class="mb-1 block">{{ __('booking.message') }}</span>
            <textarea name="message" rows="4" maxlength="2000" class="textarea textarea-lg w-full text-base">{{ $booking->message }}</textarea>
        </label>

        <input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="hidden" />

        @if ($booking->hasFailed)
            <p role="alert" class="alert alert-error text-base sm:col-span-2">{{ __('booking.failed') }}</p>
        @endif

        <button type="submit" class="btn btn-primary btn-lg text-base sm:col-span-2 sm:justify-self-start">{{ __('booking.send') }}</button>
    </form>
@endif
