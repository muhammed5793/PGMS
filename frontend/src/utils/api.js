// Central API Utility
import { jwtDecode } from 'jwt-decode';

export const fetchWithAuth = async (url, options = {}) => {
  const token = localStorage.getItem('access_token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401 || response.status === 403) {
    // In a real app, handle refresh token logic here.
    // For now, clear the token and let the app handle redirection.
    localStorage.removeItem('access_token');
    window.location.href = '/login';
  }

  return response;
};

export const getUserDetails = () => {
  const token = localStorage.getItem('access_token');
  if (!token) return null;
  
  try {
    const decoded = jwtDecode(token);
    return decoded; // contains { user_id, role, pg_id, exp }
  } catch (error) {
    console.error("Invalid token", error);
    return null;
  }
};
