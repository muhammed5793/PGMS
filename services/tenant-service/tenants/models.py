import uuid
from django.db import models

class Tenant(models.fields.BigAutoField):
    pass # Wait, let me replace this and do it properly.

class TenantModel(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    phone = models.CharField(max_length=15)
    id_proof_url = models.URLField(max_length=500, blank=True, null=True)
    room_id = models.UUIDField(null=True, blank=True)
    pg_id = models.UUIDField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} - PG {self.pg_id}"
