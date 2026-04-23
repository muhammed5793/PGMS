import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import { fetchWithAuth } from '../utils/api';
import { User, Shield, Key, Bell, Building } from 'lucide-react';

export default function Settings() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetchWithAuth('/api/auth/api/users/profile/');
        if (!response.ok) throw new Error('Failed to fetch profile information');
        const data = await response.json();
        setProfile(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) return <div style={{ textAlign: 'center', marginTop: '3rem' }}>Loading Settings...</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ marginBottom: '0.5rem' }}>System Settings</h1>
        <p>Manage your account profile and PG preferences.</p>
      </div>

      {error && (
        <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '8px', marginBottom: '2rem' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        {/* Sidebar Navigation (Visual Only) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <button className="btn" style={{ textAlign: 'left', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
            <User size={18} style={{ marginRight: '0.75rem', display: 'inline-block', verticalAlign: 'middle' }} /> Account Profile
          </button>
          <button className="btn" style={{ textAlign: 'left', background: 'transparent', color: 'var(--text-muted)' }}>
            <Building size={18} style={{ marginRight: '0.75rem', display: 'inline-block', verticalAlign: 'middle' }} /> PG Details
          </button>
          <button className="btn" style={{ textAlign: 'left', background: 'transparent', color: 'var(--text-muted)' }}>
            <Shield size={18} style={{ marginRight: '0.75rem', display: 'inline-block', verticalAlign: 'middle' }} /> Security
          </button>
          <button className="btn" style={{ textAlign: 'left', background: 'transparent', color: 'var(--text-muted)' }}>
            <Bell size={18} style={{ marginRight: '0.75rem', display: 'inline-block', verticalAlign: 'middle' }} /> Notifications
          </button>
        </div>

        {/* Content Area */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          <Card>
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <User size={20} color="var(--primary)" /> Profile Information
            </h3>

            {profile ? (
              <div style={{ display: 'grid', gap: '1.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Username</label>
                    <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                      {profile.username}
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Role</label>
                    <div style={{ padding: '0.75rem', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)', borderRadius: '8px', border: '1px solid rgba(59, 130, 246, 0.2)', fontWeight: 'bold' }}>
                      {profile.role.replace('_', ' ')}
                    </div>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Email Address</label>
                  <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
                    {profile.email || 'No email provided'}
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>PG Identifier (UUID)</label>
                  <div style={{ padding: '0.75rem', background: 'rgba(0,0,0,0.3)', borderRadius: '8px', border: '1px dashed var(--text-muted)', fontFamily: 'monospace', color: 'var(--warning)' }}>
                    {profile.pg_id}
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>This UUID uniquely identifies your PG branch across all microservices.</p>
                </div>
              </div>
            ) : (
              <p>No profile data available.</p>
            )}
          </Card>

          <Card>
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Key size={20} color="var(--accent)" /> Password Management
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              For security reasons, password resets must be performed by contacting the system administrator or using the "Forgot Password" flow on the login screen.
            </p>
            <Button variant="outline" style={{ opacity: 0.5, cursor: 'not-allowed' }}>
              Request Password Reset
            </Button>
          </Card>

        </div>
      </div>
    </div>
  );
}
