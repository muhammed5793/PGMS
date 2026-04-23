import uuid
from django.db import models
from datetime import date

class Menu(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    pg_id = models.UUIDField()
    date = models.DateField(default=date.today)
    breakfast = models.TextField(blank=True)
    lunch = models.TextField(blank=True)
    dinner = models.TextField(blank=True)

    class Meta:
        unique_together = ('pg_id', 'date')

    def __str__(self):
        return f"Menu for {self.date}"

class MealTracking(models.Model):
    class MealType(models.TextChoices):
        BREAKFAST = 'BREAKFAST', 'Breakfast'
        LUNCH = 'LUNCH', 'Lunch'
        DINNER = 'DINNER', 'Dinner'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant_id = models.UUIDField()
    pg_id = models.UUIDField()
    date = models.DateField(default=date.today)
    meal_type = models.CharField(max_length=15, choices=MealType.choices)
    is_participating = models.BooleanField(default=True)

    class Meta:
        unique_together = ('tenant_id', 'date', 'meal_type')
        
    def __str__(self):
        return f"Meal Track: {self.tenant_id} on {self.date} for {self.meal_type}"
