from datetime import date

from django import forms
from django.utils import timezone

from .client import client
from .models import Hotel, Room
from .site import Site

MAX_MESSAGE_LENGTH = 2000


class DateInput(forms.DateInput):
    input_type = "date"


class BookingForm(forms.Form):
    name = forms.CharField(max_length=100)
    email = forms.EmailField()
    arrival = forms.DateField(widget=DateInput)
    departure = forms.DateField(widget=DateInput)
    guests = forms.IntegerField(initial=2, max_value=8, min_value=1)
    message = forms.CharField(required=False)

    # People do not see this field, so only bots fill it.
    website = forms.CharField(required=False)

    def visible(self) -> list[forms.BoundField]:
        return [self[name] for name in ("name", "email", "arrival", "departure", "guests")]

    def clean_arrival(self) -> date:
        arrival = self.cleaned_data["arrival"]
        if arrival < timezone.now().date():
            raise forms.ValidationError("The arrival is in the past.")

        return arrival

    def clean_departure(self) -> date:
        arrival = self.cleaned_data.get("arrival")
        departure = self.cleaned_data["departure"]

        if arrival and departure <= arrival:
            raise forms.ValidationError("The departure must be after the arrival.")

        return departure

    def clean_message(self) -> str:
        return self.cleaned_data["message"][:MAX_MESSAGE_LENGTH]


def create_booking(site: Site, hotel: Hotel, room: Room | None, form: BookingForm) -> None:
    """The room is empty, when the request is for any room of the hotel."""
    data = form.cleaned_data

    # Pretend that everything is fine, so that bots do not try again.
    if data["website"]:
        return

    client.contents.post_content(
        "booking-requests",
        {
            "name": {"iv": data["name"]},
            "email": {"iv": data["email"]},
            "hotel": {"iv": [hotel.id]},
            "room": {"iv": [room.id] if room else []},
            "arrival": {"iv": f"{data['arrival']}T00:00:00Z"},
            "departure": {"iv": f"{data['departure']}T00:00:00Z"},
            "guests": {"iv": data["guests"]},
            "message": {"iv": data["message"]},
            # The rule in Squidex answers in this language.
            "language": {"iv": site.locale},
        },
    )
