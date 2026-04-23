from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import TenantModel
from .serializers import TenantSerializer
from .services import create_auth_user_for_tenant, assign_room_and_increment_occupancy, create_initial_rent, decrement_room_occupancy
from .permissions import IsSuperAdmin, IsPGOwner, IsTenant, IsSuperAdminOrPGOwner

class TenantViewSet(viewsets.ModelViewSet):
    serializer_class = TenantSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy', 'generate_bills']:
            permission_classes = [permissions.IsAuthenticated, IsSuperAdminOrPGOwner]
        else:
            permission_classes = [permissions.IsAuthenticated]
        return [permission() for permission in permission_classes]

    def get_queryset(self):
        user = self.request.user
        
        if getattr(user, 'role', '') == 'SUPER_ADMIN':
            return TenantModel.objects.all()
        elif getattr(user, 'role', '') == 'PG_OWNER':
            return TenantModel.objects.filter(pg_id=user.pg_id)
        elif getattr(user, 'role', '') == 'TENANT':
            return TenantModel.objects.filter(id=user.id)
            
        return TenantModel.objects.none()

    def perform_create(self, serializer):
        tenant = serializer.save()
        
        # Trigger Inter-Service Communications
        create_auth_user_for_tenant(tenant)
        assign_room_and_increment_occupancy(tenant)
        create_initial_rent(tenant)

    def perform_destroy(self, instance):
        # Decrement room occupancy before deleting
        decrement_room_occupancy(instance)
        instance.delete()

    @action(detail=False, methods=['post'])
    def generate_bills(self, request):
        user = request.user
        pg_id = request.data.get('pg_id') or user.pg_id
        
        if not pg_id:
            return Response({"detail": "pg_id is required"}, status=status.HTTP_400_BAD_REQUEST)
            
        tenants = TenantModel.objects.filter(pg_id=pg_id, is_active=True)
        count = 0
        for tenant in tenants:
            create_initial_rent(tenant)
            count += 1
            
        return Response({"status": "success", "message": f"Generated bills for {count} tenants"}, status=status.HTTP_200_OK)

