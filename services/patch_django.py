import os

services = {
    'tenant-service': ('tenant_service', 'tenants'),
    'room-service': ('room_service', 'rooms'),
    'rent-service': ('rent_service', 'rents'),
    'attendance-service': ('attendance_service', 'attendance'),
    'complaint-service': ('complaint_service', 'complaints'),
    'mess-service': ('mess_service', 'mess'),
    'notification-service': ('notification_service', 'notifications'),
}

base_path = '/home/c913/Desktop/pgms/services'

for service_dir, (proj_name, app_name) in services.items():
    settings_path = os.path.join(base_path, service_dir, proj_name, 'settings.py')
    if os.path.exists(settings_path):
        with open(settings_path, 'r') as f:
            content = f.read()
        
        if 'rest_framework' not in content:
            content = content.replace(
"    'django.contrib.staticfiles',\n]",
f"    'django.contrib.staticfiles',\n    'rest_framework',\n    '{app_name}',\n]"
            )
            with open(settings_path, 'w') as f:
                f.write(content)

    urls_path = os.path.join(base_path, service_dir, proj_name, 'urls.py')
    if os.path.exists(urls_path):
        urls_content = f"from django.contrib import admin\nfrom django.urls import path, include\n\nurlpatterns = [\n    path('admin/', admin.site.urls),\n    path('api/{app_name}/', include('{app_name}.urls')),\n]\n"
        with open(urls_path, 'w') as f:
            f.write(urls_content)

print("Updated all settings and urls")
