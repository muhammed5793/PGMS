import uuid
from django.db import models
from datetime import date

class Attendance(models.Model):
    class StatusChoices(models.TextChoices):
        PRESENT = 'PRESENT', 'Present'
        ABSENT = 'ABSENT', 'Absent'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant_id = models.UUIDField()
    pg_id = models.UUIDField()
    date = models.DateField(default=date.today)
    check_in_time = models.DateTimeField(null=True, blank=True)
    check_out_time = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=10, choices=StatusChoices.choices, default=StatusChoices.ABSENT)

    class Meta:
        unique_together = ('tenant_id', 'date')

    def __str__(self):
        return f"Attendance {self.tenant_id} on {self.date}"
