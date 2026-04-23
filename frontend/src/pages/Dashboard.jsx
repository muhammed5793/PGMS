import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Button from '../components/Button';
import { Users, Home, IndianRupee, AlertCircle } from 'lucide-react';
import { fetchWithAuth, getUserDetails } from '../utils/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState({
    tenants: 0,
    rooms: 0,
    rentsPending: 0,
    complaints: 0
  });
  const [recentTenants, setRecentTenants] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isTenantModalOpen, setIsTenantModalOpen] = useState(false);
  const [tenantForm, setTenantForm] = useState({ name: '', phone: '', room_id: '' });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const user = getUserDetails();

  const fetchDashboardData = async () => {
    try {
      const [tenantsRes, roomsRes, rentsRes, complaintsRes] = await Promise.all([
        fetchWithAuth('/api/tenant/api/tenants/tenants/'),
        fetchWithAuth('/api/room/api/rooms/rooms/'),
        fetchWithAuth('/api/rent/api/rents/rents/'),
        fetchWithAuth('/api/complaint/api/complaints/complaints/')
      ]);

      if (tenantsRes.ok && roomsRes.ok && rentsRes.ok && complaintsRes.ok) {
        const tenants = await tenantsRes.json();
        const rooms = await roomsRes.json();
        const rents = await rentsRes.json();
        const complaints = await complaintsRes.json();

        setMetrics({
          tenants: tenants.length || 0,
          rooms: rooms.length || 0,
          rentsPending: rents.filter(r => r.status === 'PENDING').length || 0,
          complaints: complaints.filter(c => c.status === 'OPEN').length || 0
        });

        setRecentTenants(tenants.slice(-3).reverse());
      }
    } catch (error) {
      console.error("Failed to load dashboard data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleOnboardTenant = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    try {
      const payload = {
        ...tenantForm,
        pg_id: user?.pg_id || '00000000-0000-0000-0000-000000000000'
      };

      const res = await fetchWithAuth('/api/tenant/api/tenants/tenants/', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || 'Failed to onboard tenant');
      }

      // Success
      setIsTenantModalOpen(false);
      setTenantForm({ name: '', phone: '', room_id: '' });
      fetchDashboardData(); // Refresh Data
    } catch (err) {
      setFormError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const stats = [
    { label: 'Total Tenants', value: metrics.tenants, icon: <Users size={24} color="var(--primary)" />, trend: 'Active' },
    { label: 'Total Rooms', value: metrics.rooms, icon: <Home size={24} color="var(--accent)" />, trend: 'Managed' },
    { label: 'Pending Rents', value: metrics.rentsPending, icon: <IndianRupee size={24} color="var(--warning)" />, trend: 'Require follow-up' },
    { label: 'Open Complaints', value: metrics.complaints, icon: <AlertCircle size={24} color="var(--danger)" />, trend: 'Need attention' }
  ];

  if (loading) {
    return <div style={{ textAlign: 'center', marginTop: '3rem' }}>Loading Dashboard...</div>;
  }

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ marginBottom: '0.5rem' }}>Dashboard Overview</h1>
        <p>Welcome back! Here's what's happening at your PG today.</p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        {stats.map((stat, i) => (
          <Card key={i} className="animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <p style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>{stat.label}</p>
                <h3 style={{ fontSize: '2rem', margin: 0 }}>{stat.value}</h3>
              </div>
              <div style={{
                padding: '0.75rem',
                background: 'rgba(255,255,255,0.05)',
                borderRadius: '12px'
              }}>
                {stat.icon}
              </div>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{stat.trend}</p>
          </Card>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        <Card className="animate-fade-in" style={{ animationDelay: '0.4s' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Recent Onboardings</h3>
          {recentTenants.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No tenants found.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)' }}>
                  <th style={{ paddingBottom: '0.75rem' }}>Name</th>
                  <th style={{ paddingBottom: '0.75rem' }}>Room ID</th>
                  <th style={{ paddingBottom: '0.75rem' }}>Move-in Date</th>
                  <th style={{ paddingBottom: '0.75rem' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentTenants.map((tenant, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '1rem 0' }}>{tenant.name || 'Unknown'}</td>
                    <td style={{ padding: '1rem 0' }}>{tenant.room_id || 'N/A'}</td>
                    <td style={{ padding: '1rem 0' }}>{new Date(tenant.created_at).toLocaleDateString()}</td>
                    <td style={{ padding: '1rem 0' }}>
                      <span style={{
                        color: tenant.is_active ? 'var(--success)' : 'var(--danger)',
                        background: tenant.is_active ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '20px',
                        fontSize: '0.8rem'
                      }}>
                        {tenant.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>

        <Card className="animate-fade-in" style={{ animationDelay: '0.5s' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setIsTenantModalOpen(true)}>+ Onboard Tenant</button>
            <button className="btn" style={{ background: 'rgba(255,255,255,0.05)', color: 'white', width: '100%' }} onClick={() => navigate('/rooms')}>Add New Room</button>
            <button className="btn" style={{ background: 'rgba(255,255,255,0.05)', color: 'white', width: '100%' }} onClick={() => navigate('/invoices')}>Generate Invoices</button>
          </div>
        </Card>
      </div>

      <Modal isOpen={isTenantModalOpen} onClose={() => setIsTenantModalOpen(false)} title="Onboard New Tenant">
        <form onSubmit={handleOnboardTenant}>
          {formError && (
            <div style={{ padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.875rem' }}>
              {formError}
            </div>
          )}
          <Input
            label="Full Name"
            placeholder="e.g. Rahul Sharma"
            value={tenantForm.name}
            onChange={(e) => setTenantForm({ ...tenantForm, name: e.target.value })}
            required
          />
          <Input
            label="Phone Number"
            placeholder="e.g. +91 9876543210"
            value={tenantForm.phone}
            onChange={(e) => setTenantForm({ ...tenantForm, phone: e.target.value })}
            required
          />
          <Input
            label="Room ID (UUID)"
            placeholder="Enter Room UUID"
            value={tenantForm.room_id}
            onChange={(e) => setTenantForm({ ...tenantForm, room_id: e.target.value })}
            required
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
            <Button variant="outline" onClick={() => setIsTenantModalOpen(false)} type="button">Cancel</Button>
            <Button type="submit" variant="primary" disabled={formLoading}>
              {formLoading ? 'Onboarding...' : 'Onboard Tenant'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
