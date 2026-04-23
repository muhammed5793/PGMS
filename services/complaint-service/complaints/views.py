from rest_framework import viewsets, permissions
from .models import Complaint
from .serializers import ComplaintSerializer
from .services import notify_complaint_update
from .permissions import IsSuperAdminOrPGOwner

class ComplaintViewSet(viewsets.ModelViewSet):
    serializer_class = ComplaintSerializer

    def get_permissions(self):
        # Tenants can create complaints, but only PG_OWNER/SUPER_ADMIN can update/delete them
        if self.action in ['update', 'partial_update', 'destroy']:
            permission_classes = [permissions.IsAuthenticated, IsSuperAdminOrPGOwner]
        else:
            permission_classes = [permissions.IsAuthenticated]
        return [permission() for permission in permission_classes]

    def get_queryset(self):
        user = getattr(self.request, 'user', None)
        if not user or not user.is_authenticated:
            return Complaint.objects.none()

        if getattr(user, 'role', '') == 'SUPER_ADMIN':
            return Complaint.objects.all()
        elif getattr(user, 'role', '') == 'PG_OWNER':
            return Complaint.objects.filter(pg_id=user.pg_id)
        elif getattr(user, 'role', '') == 'TENANT':
            return Complaint.objects.filter(tenant_id=user.id)
            
        return Complaint.objects.none()

    def perform_update(self, serializer):
        # We check if the status changed
        instance = self.get_object()
        old_status = instance.status
        
        updated_complaint = serializer.save()
        
        if old_status != updated_complaint.status:
            notify_complaint_update(updated_complaint)

