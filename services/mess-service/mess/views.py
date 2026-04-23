from rest_framework import viewsets, permissions
from .models import Menu, MealTracking
from .serializers import MenuSerializer, MealTrackingSerializer
from .permissions import IsSuperAdminOrPGOwner

class MenuViewSet(viewsets.ModelViewSet):
    serializer_class = MenuSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            permission_classes = [permissions.IsAuthenticated, IsSuperAdminOrPGOwner]
        else:
            permission_classes = [permissions.IsAuthenticated]
        return [permission() for permission in permission_classes]

    def get_queryset(self):
        user = getattr(self.request, 'user', None)
        if not user or not user.is_authenticated:
            return Menu.objects.none()

        if getattr(user, 'role', '') == 'SUPER_ADMIN':
            return Menu.objects.all()
        elif getattr(user, 'role', '') in ['PG_OWNER', 'TENANT']:
            return Menu.objects.filter(pg_id=user.pg_id)
            
        return Menu.objects.none()

class MealTrackingViewSet(viewsets.ModelViewSet):
    serializer_class = MealTrackingSerializer

    def get_queryset(self):
        user = getattr(self.request, 'user', None)
        if not user or not user.is_authenticated:
            return MealTracking.objects.none()

        if getattr(user, 'role', '') == 'SUPER_ADMIN':
            return MealTracking.objects.all()
        elif getattr(user, 'role', '') == 'PG_OWNER':
            return MealTracking.objects.filter(pg_id=user.pg_id)
        elif getattr(user, 'role', '') == 'TENANT':
            return MealTracking.objects.filter(tenant_id=user.id)
            
        return MealTracking.objects.none()
