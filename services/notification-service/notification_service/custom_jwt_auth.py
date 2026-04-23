import jwt
from collections import namedtuple
from rest_framework import authentication, exceptions
from django.conf import settings

class MockUser:
    def __init__(self, id, role, pg_id):
        self.id = id
        self.role = role
        self.pg_id = pg_id
        self.is_authenticated = True

class SharedJWTAuthentication(authentication.BaseAuthentication):
    def authenticate(self, request):
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return None

        token = auth_header.split(' ')[1]
        try:
            # We use the shared SECRET_KEY to decode
            payload = jwt.decode(token, settings.SECRET_KEY, algorithms=['HS256'])
            user = MockUser(
                id=payload.get('user_id'),
                role=payload.get('role'),
                pg_id=payload.get('pg_id')
            )
            return (user, None)
        except jwt.ExpiredSignatureError:
            raise exceptions.AuthenticationFailed('Token has expired')
        except jwt.InvalidTokenError:
            raise exceptions.AuthenticationFailed('Invalid token')

    def authenticate_header(self, request):
        return 'Bearer'
