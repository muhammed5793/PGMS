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

def notify_complaint_update(complaint):
    """
    Calls Notification Service to alert the tenant about a complaint update.
    """
    url = os.environ.get('NOTIFICATION_SERVICE_URL', 'http://localhost:8006') + '/notifications/notifications/'
    
    message = f"Complaint '{complaint.title}' status changed to {complaint.status}."
    
    payload = {
        "tenant_id": str(complaint.tenant_id),
        "pg_id": str(complaint.pg_id),
        "type": "COMPLAINT_UPDATE",
        "message": message
    }
    
    session = get_session()
    try:
        response = session.post(url, json=payload, headers=get_internal_headers(), timeout=5)
        response.raise_for_status()
    except requests.exceptions.RequestException as e:
        print(f"Failed to send complaint notification: {e}")
        pass
