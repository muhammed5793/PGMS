from django.urls import path
from .views import RegisterPGOwnerView, CreateUserView, UserProfileView, InternalCreateUserView, CustomTokenObtainPairView
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('register-owner/', RegisterPGOwnerView.as_view(), name='register-owner'),
    path('create-user/', CreateUserView.as_view(), name='create-user'),
    path('internal/create-user/', InternalCreateUserView.as_view(), name='internal-create-user'),
    path('profile/', UserProfileView.as_view(), name='profile'),
    path('token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]
