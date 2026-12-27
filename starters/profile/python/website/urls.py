from django.urls import path

from . import views

handler500 = views.show_error

urlpatterns = [
    path("", views.show_profile),
]
