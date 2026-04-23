from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import Attendance
from .serializers import AttendanceSerializer
from .permissions import IsSuperAdminOrPGOwner

class AttendanceViewSet(viewsets.ModelViewSet):
    serializer_class = AttendanceSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            permission_classes = [permissions.IsAuthenticated, IsSuperAdminOrPGOwner]
        else:
            permission_classes = [permissions.IsAuthenticated]
        return [permission() for permission in permission_classes]

    def get_queryset(self):
        user = getattr(self.request, 'user', None)
        if not user or not user.is_authenticated:
            return Attendance.objects.none()

        if getattr(user, 'role', '') == 'SUPER_ADMIN':
            return Attendance.objects.all()
        elif getattr(user, 'role', '') == 'PG_OWNER':
            return Attendance.objects.filter(pg_id=user.pg_id)
        elif getattr(user, 'role', '') == 'TENANT':
            return Attendance.objects.filter(tenant_id=user.id)
            
        return Attendance.objects.none()

    @action(detail=False, methods=['post'])
    def check_in(self, request):
        tenant_id = request.data.get('tenant_id')
        pg_id = request.data.get('pg_id')
        today = timezone.now().date()

        attendance, created = Attendance.objects.get_or_create(
            tenant_id=tenant_id, date=today,
            defaults={'pg_id': pg_id, 'status': Attendance.StatusChoices.PRESENT}
        )
        
        attendance.check_in_time = timezone.now()
        attendance.status = Attendance.StatusChoices.PRESENT
        attendance.save()
        return Response(AttendanceSerializer(attendance).data)

    @action(detail=False, methods=['post'])
    def check_out(self, request):
        tenant_id = request.data.get('tenant_id')
        today = timezone.now().date()
        
        try:
            attendance = Attendance.objects.get(tenant_id=tenant_id, date=today)
            attendance.check_out_time = timezone.now()
            attendance.save()
            return Response(AttendanceSerializer(attendance).data)
        except Attendance.DoesNotExist:
            return Response({'error': 'No check-in found for today'}, status=status.HTTP_404_NOT_FOUND)
