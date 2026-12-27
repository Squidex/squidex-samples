import re

from django import forms

from .client import client
from .models import Hotel


class ReviewForm(forms.Form):
    name = forms.CharField(max_length=100)
    rating = forms.ChoiceField(choices=[(str(x), str(x)) for x in range(1, 6)])
    text = forms.CharField(max_length=1000, min_length=10)

    # People do not see this field, so only bots fill it.
    website = forms.CharField(required=False)

    def clean_text(self) -> str:
        text = self.cleaned_data["text"]

        # The same rule is part of the script in Squidex.
        if re.search(r"https?:|www\.", text, re.IGNORECASE):
            raise forms.ValidationError("The review contains a link.")

        return text


def create_review(hotel: Hotel, form: ReviewForm) -> None:
    """The review is a draft until an editor publishes it."""
    data = form.cleaned_data

    # Pretend that everything is fine, so that bots do not try again.
    if data["website"]:
        return

    client.contents.post_content(
        "reviews",
        {
            "name": {"iv": data["name"]},
            "hotel": {"iv": [hotel.id]},
            "rating": {"iv": int(data["rating"])},
            "text": {"iv": data["text"]},
        },
    )
