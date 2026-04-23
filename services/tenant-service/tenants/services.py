import requests
import os
import datetime
from django.conf import settings
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

def get_session():
    session = requests.Session()
    # Retry on 500, 502, 503, 504 with backoff
    retry = Retry(connect=3, backoff_factor=0.5, status_forcelist=[500, 502, 503, 504])
    adapter = HTTPAdapter(max_retries=retry)
    session.mount('http://', adapter)
    session.mount('https://', adapter)
    return session

def get_internal_headers():
    return {
        'X-Internal-API-Key': os.environ.get('INTERNAL_API_KEY', 'pgms-internal-secret-123'),
        'Content-Type': 'application/json'
    }

def create_auth_user_for_tenant(tenant):
    """
    Calls the Auth Service to create a user for the new tenant.
    """
    url = os.environ.get('AUTH_SERVICE_URL', 'http://localhost:8001') + '/api/users/internal/create-user/'
    
    username = f"tenant_{str(tenant.id)[:8]}"
    default_password = "changeme123"
    
    payload = {
        "username": username,
        "email": f"{username}@example.com",
        "password": default_password,
        "phone": tenant.phone,
        "role": "TENANT",
        "pg_id": str(tenant.pg_id)
    }
    
    session = get_session()
    try:
        response = session.post(url, json=payload, headers=get_internal_headers(), timeout=5)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"Failed to create auth user for tenant: {e}")
        pass

def assign_room_and_increment_occupancy(tenant):
    """
    Calls Room Service to increment room occupancy.
    """
    if not tenant.room_id:
        return None
        
    url = os.environ.get('ROOM_SERVICE_URL', 'http://localhost:8002') + f'/api/rooms/rooms/{tenant.room_id}/increment_occupancy/'
    
    session = get_session()
    try:
        response = session.post(url, headers=get_internal_headers(), timeout=5)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"Failed to increment occupancy for room {tenant.room_id}: {e}")
        pass

def decrement_room_occupancy(tenant):
    """
    Calls Room Service to decrement room occupancy.
    """
    if not tenant.room_id:
        return None
        
    url = os.environ.get('ROOM_SERVICE_URL', 'http://localhost:8002') + f'/api/rooms/rooms/{tenant.room_id}/decrement_occupancy/'
    
    session = get_session()
    try:
        response = session.post(url, headers=get_internal_headers(), timeout=5)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f"Failed to decrement occupancy for room {tenant.room_id}: {e}")
        pass

def create_initial_rent(tenant):
    """
    Calls Rent Service to create the first month's rent.
    """
    if not tenant.room_id:
        return
        
    session = get_session()
    
    # 1. Fetch Room Price
    room_url = os.environ.get('ROOM_SERVICE_URL', 'http://localhost:8002') + f'/api/rooms/rooms/{tenant.room_id}/'
    try:
        room_resp = session.get(room_url, headers=get_internal_headers(), timeout=5)
        room_resp.raise_for_status()
        room_data = room_resp.json()
        amount = room_data.get('price_per_bed', 0)
    except requests.exceptions.RequestException as e:
        print(f"Failed to fetch room price: {e}")
        amount = 5000.00 # Fallback
        
    # 2. Create Rent
    rent_url = os.environ.get('RENT_SERVICE_URL', 'http://localhost:8003') + '/api/rents/rents/'
    today = datetime.date.today()
    if today.month == 12:
        due_date = datetime.date(today.year + 1, 1, 1)
    else:
        due_date = datetime.date(today.year, today.month + 1, 1)
        
    payload = {
        "tenant_id": str(tenant.id),
        "pg_id": str(tenant.pg_id),
        "amount": amount,
        "due_date": due_date.isoformat(),
        "status": "UNPAID"
    }
    
    try:
        rent_resp = session.post(rent_url, json=payload, headers=get_internal_headers(), timeout=5)
        rent_resp.raise_for_status()
    except requests.exceptions.RequestException as e:
        print(f"Failed to create rent: {e}")
        pass
