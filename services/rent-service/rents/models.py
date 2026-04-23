import uuid
from django.db import models

class Rent(models.Model):
    class RentStatus(models.TextChoices):
        PAID = 'PAID', 'Paid'
        UNPAID = 'UNPAID', 'Unpaid'
        PARTIAL = 'PARTIAL', 'Partial'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant_id = models.UUIDField()
    pg_id = models.UUIDField()
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    due_date = models.DateField()
    status = models.CharField(max_length=20, choices=RentStatus.choices, default=RentStatus.UNPAID)
    fine_applied = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    payment_proof_url = models.URLField(max_length=500, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def apply_fine(self):
        # Adds 500 fine
        self.fine_applied += 500.00
        self.save()

    def __str__(self):
        return f"Rent for Tenant {self.tenant_id} - {self.status}"
