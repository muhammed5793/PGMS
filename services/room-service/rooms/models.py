import uuid
from django.db import models

class Room(models.Model):
    class RoomTypes(models.TextChoices):
        SINGLE = 'SINGLE', 'Single'
        DOUBLE = 'DOUBLE', '2-sharing'
        TRIPLE = 'TRIPLE', '3-sharing'
        QUAD = 'QUAD', '4-sharing'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    room_number = models.CharField(max_length=20)
    room_type = models.CharField(max_length=20, choices=RoomTypes.choices, default=RoomTypes.DOUBLE)
    capacity = models.IntegerField(default=2)
    occupied_count = models.IntegerField(default=0)
    price_per_bed = models.DecimalField(max_digits=10, decimal_places=2)
    pg_id = models.UUIDField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Room {self.room_number} ({self.get_room_type_display()})"
