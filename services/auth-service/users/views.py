import uuid
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import UserSerializer, RegisterOwnerSerializer, CreateUserSerializer, CustomTokenObtainPairSerializer

User = get_user_model()

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class RegisterPGOwnerView(generics.CreateAPIView):
    serializer_class = RegisterOwnerSerializer
    permission_classes = [permissions.AllowAny]

    def perform_create(self, serializer):
        # Generate a new PG ID for the owner if not provided
        pg_id = self.request.data.get('pg_id')
        if not pg_id:
            pg_id = uuid.uuid4()
        serializer.save(pg_id=pg_id)

class CreateUserView(generics.CreateAPIView):
    serializer_class = CreateUserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def create(self, request, *args, **kwargs):
        # Only PG Owner can create users for their PG
        if request.user.role != User.Roles.PG_OWNER:
            return Response({"error": "Only PG Owner can create users."}, status=status.HTTP_403_FORBIDDEN)
        
        # Force the pg_id of the created user to be the same as the PG owner
        data = request.data.copy()
        data['pg_id'] = request.user.pg_id
        
        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

class InternalCreateUserView(generics.CreateAPIView):
    serializer_class = CreateUserSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        internal_key = request.headers.get('X-Internal-API-Key')
        from django.conf import settings
        import os
        expected_key = os.environ.get('INTERNAL_API_KEY', 'pgms-internal-secret-123')
        if internal_key != expected_key:
            return Response({"error": "Unauthorized internal request."}, status=status.HTTP_403_FORBIDDEN)
        
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

class UserProfileView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user
