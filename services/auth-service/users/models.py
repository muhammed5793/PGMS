import uuid
from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    class Roles(models.TextChoices):
        SUPER_ADMIN = 'SUPER_ADMIN', 'Super Admin'
        PG_OWNER = 'PG_OWNER', 'PG Owner'
        TENANT = 'TENANT', 'Tenant'
        STAFF = 'STAFF', 'Staff'
        COOK = 'COOK', 'Cook'
        CLEANING_STAFF = 'CLEANING_STAFF', 'Cleaning Staff'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    role = models.CharField(max_length=20, choices=Roles.choices, default=Roles.TENANT)
    pg_id = models.UUIDField(null=True, blank=True, help_text="Null for Super Admins. Required for others.")
    phone = models.CharField(max_length=15, null=True, blank=True)

    # Add related_name to avoid conflicts
    groups = models.ManyToManyField(
        'auth.Group',
        related_name='custom_user_set',
        blank=True,
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        related_name='custom_user_set',
        blank=True,
    )

    def __str__(self):
        return f"{self.username} ({self.role})"
