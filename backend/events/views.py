from django.contrib.auth import authenticate
from django.db.models import Q
from rest_framework import generics, permissions, status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response

from .models import RSVP, Event
from .permissions import IsOrganizerOrReadOnly
from .serializers import EventSerializer, RegisterSerializer


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        return Response(
            {"token": token.key, "username": user.username},
            status=status.HTTP_201_CREATED,
        )


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def login_view(request):
    username = request.data.get("username", "").strip()
    password = request.data.get("password", "")

    if not username or not password:
        return Response(
            {"detail": "Username and password are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = authenticate(username=username, password=password)
    if user is None:
        return Response(
            {"detail": "Invalid username or password."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    token, _ = Token.objects.get_or_create(user=user)
    return Response({"token": token.key, "username": user.username})


@api_view(["POST"])
def logout_view(request):
    if request.user.is_authenticated:
        Token.objects.filter(user=request.user).delete()
    return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def me_view(request):
    return Response({"id": request.user.id, "username": request.user.username})


class EventViewSet(viewsets.ModelViewSet):
    serializer_class = EventSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOrganizerOrReadOnly]

    def get_queryset(self):
        qs = Event.objects.select_related("organizer").all()
        params = self.request.query_params
        user = self.request.user

        search = params.get("search")
        if search:
            qs = qs.filter(
                Q(title__icontains=search)
                | Q(description__icontains=search)
                | Q(location__icontains=search)
            )

        category = params.get("category")
        if category:
            qs = qs.filter(category=category)

        # ?mine=true -> events I created, ?attending=true -> events I RSVP'd to
        if user.is_authenticated:
            if params.get("mine") == "true":
                qs = qs.filter(organizer=user)
            if params.get("attending") == "true":
                qs = qs.filter(rsvps__user=user)

        return qs

    def perform_create(self, serializer):
        serializer.save(organizer=self.request.user)

    @action(detail=True, methods=["post", "delete"],
            permission_classes=[permissions.IsAuthenticated])
    def rsvp(self, request, pk=None):
        event = self.get_object()

        if request.method == "DELETE":
            deleted, _ = RSVP.objects.filter(event=event, user=request.user).delete()
            if not deleted:
                return Response({"detail": "You weren't signed up for this event."},
                                status=status.HTTP_400_BAD_REQUEST)
            return Response(self.get_serializer(event).data)

        if event.organizer == request.user:
            return Response({"detail": "You're the organizer of this event."},
                            status=status.HTTP_400_BAD_REQUEST)
        if RSVP.objects.filter(event=event, user=request.user).exists():
            return Response({"detail": "You already RSVP'd."},
                            status=status.HTTP_400_BAD_REQUEST)
        if event.rsvps.count() >= event.capacity:
            return Response({"detail": "Sorry, this event is full."},
                            status=status.HTTP_400_BAD_REQUEST)

        RSVP.objects.create(event=event, user=request.user)
        return Response(self.get_serializer(event).data, status=status.HTTP_201_CREATED)
