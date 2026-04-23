from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MenuViewSet, MealTrackingViewSet

router = DefaultRouter()
router.register(r'menus', MenuViewSet, basename='menu')
router.register(r'meal-tracking', MealTrackingViewSet, basename='meal-tracking')

urlpatterns = [
    path('', include(router.urls)),
]
