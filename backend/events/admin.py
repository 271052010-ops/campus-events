from django.contrib import admin

from .models import RSVP, Event


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ["title", "date", "location", "organizer", "capacity"]
    list_filter = ["category"]
    search_fields = ["title", "location"]


admin.site.register(RSVP)
