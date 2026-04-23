import requests
import os
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

def get_session():
    session = requests.Session()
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

def notify_rent_generated(rent):
    """
    Calls Notification Service to alert the tenant about a new rent invoice.
    """
    url = os.environ.get('NOTIFICATION_SERVICE_URL', 'http://localhost:8006') + '/notifications/notifications/'
    
    message = f"Rent invoice generated for amount {rent.amount}. Due date: {rent.due_date}."
    
    payload = {
        "tenant_id": str(rent.tenant_id),
        "pg_id": str(rent.pg_id),
        "type": "RENT_ALERT",
        "message": message
    }
    
    session = get_session()
    try:
        response = session.post(url, json=payload, headers=get_internal_headers(), timeout=5)
        response.raise_for_status()
    except requests.exceptions.RequestException as e:
        print(f"Failed to send rent generated notification: {e}")
        pass

def notify_rent_overdue(rent):
    """
    Calls Notification Service to alert the tenant about overdue rent.
    """
    url = os.environ.get('NOTIFICATION_SERVICE_URL', 'http://localhost:8006') + '/notifications/notifications/'
    
    message = f"URGENT: Your rent of amount {rent.amount} was due on {rent.due_date} and is now overdue. Please pay immediately."
    
    payload = {
        "tenant_id": str(rent.tenant_id),
        "pg_id": str(rent.pg_id),
        "type": "RENT_ALERT",
        "message": message
    }
    
    session = get_session()
    try:
        response = session.post(url, json=payload, headers=get_internal_headers(), timeout=5)
        response.raise_for_status()
    except requests.exceptions.RequestException as e:
        print(f"Failed to send rent overdue notification: {e}")
        pass
