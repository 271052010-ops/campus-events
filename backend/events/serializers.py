from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.utils import timezone
from rest_framework import serializers

from .models import Event


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    email = serializers.EmailField(required=True)

    class Meta:
        model = User
        fields = ["id", "username", "email", "password"]

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value.lower()

    def validate(self, data):
        # run Django's built in password checks (length, common passwords, etc.)
        user = User(username=data.get("username"), email=data.get("email"))
        try:
            validate_password(data["password"], user)
        except DjangoValidationError as e:
            raise serializers.ValidationError({"password": list(e.messages)})
        return data

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class EventSerializer(serializers.ModelSerializer):
    organizer = serializers.ReadOnlyField(source="organizer.username")
    attendee_count = serializers.SerializerMethodField()
    is_attending = serializers.SerializerMethodField()
    is_owner = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            "id", "title", "description", "location", "date", "capacity",
            "category", "organizer", "attendee_count", "is_attending",
            "is_owner", "created_at",
        ]
        read_only_fields = ["created_at"]

    def get_attendee_count(self, obj):
        return obj.rsvps.count()

    def _user(self):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return request.user
        return None

    def get_is_attending(self, obj):
        user = self._user()
        return bool(user) and obj.rsvps.filter(user=user).exists()

    def get_is_owner(self, obj):
        user = self._user()
        return bool(user) and obj.organizer_id == user.id

    def validate_title(self, value):
        value = value.strip()
        if len(value) < 3:
            raise serializers.ValidationError("Title must be at least 3 characters.")
        return value

    def validate_date(self, value):
        if value < timezone.now():
            raise serializers.ValidationError("Event date can't be in the past.")
        return value

    def validate_capacity(self, value):
        if value < 1:
            raise serializers.ValidationError("Capacity must be at least 1.")
        if self.instance and value < self.instance.rsvps.count():
            raise serializers.ValidationError(
                "Capacity can't be lower than the number of people already going."
            )
        return value
