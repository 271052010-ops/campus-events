from django.conf import settings
from django.db import models


class Event(models.Model):
    CATEGORIES = [
        ("social", "Social"),
        ("academic", "Academic"),
        ("sports", "Sports"),
        ("music", "Music"),
        ("career", "Career"),
        ("other", "Other"),
    ]

    title = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    location = models.CharField(max_length=200)
    date = models.DateTimeField()
    capacity = models.PositiveIntegerField(default=50)
    category = models.CharField(max_length=20, choices=CATEGORIES, default="other")
    organizer = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="events"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["date"]

    def __str__(self):
        return self.title

    @property
    def attendee_count(self):
        return self.rsvps.count()


class RSVP(models.Model):
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name="rsvps")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="rsvps"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["event", "user"], name="one_rsvp_per_user")
        ]

    def __str__(self):
        return f"{self.user} -> {self.event}"
