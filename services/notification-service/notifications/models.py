import uuid
from django.db import models

class Notification(models.Model):
    class NotificationType(models.TextChoices):
        RENT_ALERT = 'RENT_ALERT', 'Rent Due Alert'
        COMPLAINT_UPDATE = 'COMPLAINT_UPDATE', 'Complaint Update'
        SYSTEM = 'SYSTEM', 'System Notification'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant_id = models.UUIDField(null=True, blank=True)
    pg_id = models.UUIDField()
    type = models.CharField(max_length=20, choices=NotificationType.choices, default=NotificationType.SYSTEM)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.type} - {self.message}"
