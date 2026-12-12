from datetime import timedelta

from django.contrib.auth.models import User
from django.utils import timezone
from rest_framework.test import APITestCase

from .models import Event


class EventApiTests(APITestCase):
    def setUp(self):
        self.alice = User.objects.create_user("alice", "alice@test.com", "pass12345!")
        self.bob = User.objects.create_user("bob", "bob@test.com", "pass12345!")
        self.event = Event.objects.create(
            title="Study Night",
            location="Library",
            date=timezone.now() + timedelta(days=3),
            capacity=1,
            organizer=self.alice,
        )

    def test_anyone_can_list_events(self):
        res = self.client.get("/api/events/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.data), 1)

    def test_must_login_to_create(self):
        res = self.client.post("/api/events/", {"title": "Test"})
        self.assertEqual(res.status_code, 401)

    def test_past_date_rejected(self):
        self.client.force_authenticate(self.alice)
        res = self.client.post("/api/events/", {
            "title": "Old event",
            "location": "Gym",
            "date": (timezone.now() - timedelta(days=1)).isoformat(),
            "capacity": 10,
        })
        self.assertEqual(res.status_code, 400)
        self.assertIn("date", res.data)

    def test_only_organizer_can_delete(self):
        self.client.force_authenticate(self.bob)
        res = self.client.delete(f"/api/events/{self.event.id}/")
        self.assertEqual(res.status_code, 403)

        self.client.force_authenticate(self.alice)
        res = self.client.delete(f"/api/events/{self.event.id}/")
        self.assertEqual(res.status_code, 204)

    def test_rsvp_and_full_event(self):
        carl = User.objects.create_user("carl", "carl@test.com", "pass12345!")

        self.client.force_authenticate(self.bob)
        res = self.client.post(f"/api/events/{self.event.id}/rsvp/")
        self.assertEqual(res.status_code, 201)
        self.assertTrue(res.data["is_attending"])

        # capacity is 1 so carl shouldn't get in
        self.client.force_authenticate(carl)
        res = self.client.post(f"/api/events/{self.event.id}/rsvp/")
        self.assertEqual(res.status_code, 400)

    def test_register_and_login(self):
        res = self.client.post("/api/auth/register/", {
            "username": "newuser",
            "email": "new@test.com",
            "password": "goodpass123!",
        })
        self.assertEqual(res.status_code, 201)
        self.assertIn("token", res.data)

        res = self.client.post("/api/auth/login/", {
            "username": "newuser", "password": "wrong",
        })
        self.assertEqual(res.status_code, 400)
