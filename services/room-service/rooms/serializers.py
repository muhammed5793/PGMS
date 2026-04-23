from rest_framework import serializers
from .models import Room

class RoomSerializer(serializers.ModelSerializer):
    vacancy = serializers.SerializerMethodField()

    class Meta:
        model = Room
        fields = '__all__'

    def get_vacancy(self, obj):
        return obj.capacity - obj.occupied_count
