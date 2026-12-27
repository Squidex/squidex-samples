<div class="overflow-x-auto">
    <table class="table text-base max-sm:[&_:is(td,th)]:px-2">
        <thead class="text-base">
            <tr>
                <th class="pl-0">{{ __('hotels.room') }}</th>
                <th class="max-sm:hidden">{{ __('hotels.size') }}</th>
                <th>{{ __('hotels.guests') }}</th>
                <th class="pr-0 text-right">{{ __('hotels.price') }}</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($rooms as $room)
                <tr @if ($room->editToken) squidex-token="{{ $room->editToken }}" @endif>
                    <th class="pl-0">
                        <a href="/{{ $site->locale }}/hotels/{{ $hotel->slug }}/rooms/{{ $room->slug }}" class="link">{{ $room->name }}</a>
                    </th>
                    <td class="max-sm:hidden">{{ $room->size ? "$room->size m²" : '' }}</td>
                    <td>{{ $room->guests }}</td>
                    <td class="pr-0 text-right tabular-nums">{{ $site->formatPrice($room->price) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>
</div>
