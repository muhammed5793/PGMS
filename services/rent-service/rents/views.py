from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Rent
from .serializers import RentSerializer
from .services import notify_rent_generated
import os
from .permissions import IsSuperAdminOrPGOwner

class IsInternalOrAuthenticated(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.headers.get('X-Internal-API-Key') == os.environ.get('INTERNAL_API_KEY', 'pgms-internal-secret-123'):
            return True
        return request.user and request.user.is_authenticated

class RentViewSet(viewsets.ModelViewSet):
    serializer_class = RentSerializer

    def get_permissions(self):
        if self.request.headers.get('X-Internal-API-Key') == os.environ.get('INTERNAL_API_KEY', 'pgms-internal-secret-123'):
            return [permissions.AllowAny()]
            
        if self.action in ['create', 'update', 'partial_update', 'destroy', 'mark_paid']:
            permission_classes = [permissions.IsAuthenticated, IsSuperAdminOrPGOwner]
        else:
            permission_classes = [permissions.IsAuthenticated]
        return [permission() for permission in permission_classes]

    def get_queryset(self):
        if self.request.headers.get('X-Internal-API-Key') == os.environ.get('INTERNAL_API_KEY', 'pgms-internal-secret-123'):
            return Rent.objects.all()
            
        user = getattr(self.request, 'user', None)
        if not user or not user.is_authenticated:
            return Rent.objects.none()

        if getattr(user, 'role', '') == 'SUPER_ADMIN':
            return Rent.objects.all()
        elif getattr(user, 'role', '') == 'PG_OWNER':
            return Rent.objects.filter(pg_id=user.pg_id)
        elif getattr(user, 'role', '') == 'TENANT':
            return Rent.objects.filter(tenant_id=user.id)
            
        return Rent.objects.none()

    def perform_create(self, serializer):
        rent = serializer.save()
        notify_rent_generated(rent)

    @action(detail=True, methods=['post'])
    def mark_paid(self, request, pk=None):
        rent = self.get_object()
        rent.status = Rent.RentStatus.PAID
        # Optional: Save payment_proof_url from request.data
        if 'payment_proof_url' in request.data:
            rent.payment_proof_url = request.data['payment_proof_url']
        rent.save()
        return Response({'status': 'rent marked as paid'})
