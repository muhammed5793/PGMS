from rest_framework import serializers
from .models import Menu, MealTracking

class MenuSerializer(serializers.ModelSerializer):
    class Meta:
        model = Menu
        fields = '__all__'

class MealTrackingSerializer(serializers.ModelSerializer):
    class Meta:
        model = MealTracking
        fields = '__all__'
