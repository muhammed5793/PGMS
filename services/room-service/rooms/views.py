from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Room
from .serializers import RoomSerializer
import os
from .permissions import IsSuperAdminOrPGOwner

class IsInternalOrAuthenticated(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.headers.get('X-Internal-API-Key') == os.environ.get('INTERNAL_API_KEY', 'pgms-internal-secret-123'):
            return True
        return request.user and request.user.is_authenticated

class RoomViewSet(viewsets.ModelViewSet):
    serializer_class = RoomSerializer

    def get_permissions(self):
        if self.request.headers.get('X-Internal-API-Key') == os.environ.get('INTERNAL_API_KEY', 'pgms-internal-secret-123'):
            return [permissions.AllowAny()]
            
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            permission_classes = [permissions.IsAuthenticated, IsSuperAdminOrPGOwner]
        else:
            permission_classes = [permissions.IsAuthenticated]
        return [permission() for permission in permission_classes]

    def get_queryset(self):
        # Internal calls might not have request.user set
        if self.request.headers.get('X-Internal-API-Key') == os.environ.get('INTERNAL_API_KEY', 'pgms-internal-secret-123'):
            return Room.objects.all()
            
        user = getattr(self.request, 'user', None)
        if not user or not user.is_authenticated:
            return Room.objects.none()

        if getattr(user, 'role', '') == 'SUPER_ADMIN':
            return Room.objects.all()
        elif getattr(user, 'role', '') in ['PG_OWNER', 'TENANT']:
            return Room.objects.filter(pg_id=user.pg_id)
            
        return Room.objects.none()

    @action(detail=True, methods=['post'])
    def increment_occupancy(self, request, pk=None):
        room = self.get_object()
        if room.occupied_count >= room.capacity:
            return Response({"error": "Room is already at full capacity."}, status=status.HTTP_400_BAD_REQUEST)
        room.occupied_count += 1
        room.save()
        return Response({"status": "occupancy incremented", "occupied_count": room.occupied_count})

    @action(detail=True, methods=['post'])
    def decrement_occupancy(self, request, pk=None):
        room = self.get_object()
        if room.occupied_count > 0:
            room.occupied_count -= 1
            room.save()
        return Response({"status": "occupancy decremented", "occupied_count": room.occupied_count})


