from django.http import HttpRequest, HttpResponse, HttpResponseServerError
from django.shortcuts import render

from .profile import get_profile


def show_profile(request: HttpRequest) -> HttpResponse:
    profile = get_profile()
    basics = profile["basics"]

    return render(request, "index.html", {**profile, "title": f"{basics.first_name} {basics.last_name}"})


def show_error(request: HttpRequest) -> HttpResponse:
    return HttpResponseServerError("The website is not available. Please try again later.")
