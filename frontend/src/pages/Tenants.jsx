import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Button from '../components/Button';
import { fetchWithAuth, getUserDetails } from '../utils/api';
import { Users, Plus, Edit2, Trash2 } from 'lucide-react';

export default function Tenants() {
  const [tenants, setTenants] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal State
  const [isTenantModalOpen, setIsTenantModalOpen] = useState(false);
  const [tenantForm, setTenantForm] = useState({ id: null, name: '', phone: '', id_proof_url: '', room_id: '' });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const user = getUserDetails();

  const fetchTenants = async () => {
    try {
      const response = await fetchWithAuth('/api/tenant/api/tenants/tenants/');
      if (!response.ok) throw new Error('Failed to fetch tenants');
      const data = await response.json();
      setTenants(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchRooms = async () => {
    try {
      const response = await fetchWithAuth('/api/room/api/rooms/rooms/');
      if (response.ok) {
        const data = await response.json();
        setRooms(data);
      }
    } catch (err) {
      console.error("Failed to fetch rooms", err);
    }
  };

  useEffect(() => {
    fetchTenants();
    fetchRooms();
  }, []);

  const handleOnboardTenant = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    try {
      const payload = {
        name: tenantForm.name,
        phone: tenantForm.phone,
        room_id: tenantForm.room_id,
        id_proof_url: tenantForm.id_proof_url || null,
        pg_id: user?.pg_id || '00000000-0000-0000-0000-000000000000'
      };

      const url = tenantForm.id
        ? `/api/tenant/api/tenants/tenants/${tenantForm.id}/`
        : '/api/tenant/api/tenants/tenants/';

      const method = tenantForm.id ? 'PATCH' : 'POST';

      const res = await fetchWithAuth(url, {
        method,
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || `Failed to ${tenantForm.id ? 'update' : 'onboard'} tenant`);
      }

      setIsTenantModalOpen(false);
      setTenantForm({ id: null, name: '', phone: '', id_proof_url: '', room_id: '' });
      fetchTenants(); // Refresh Data
    } catch (err) {
      setFormError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditClick = (tenant) => {
    setTenantForm({
      id: tenant.id,
      name: tenant.name,
      phone: tenant.phone,
      id_proof_url: tenant.id_proof_url || '',
      room_id: tenant.room_id || ''
    });
    setIsTenantModalOpen(true);
  };

  const handleDeleteClick = async (tenantId) => {
    if (!window.confirm("Are you sure you want to delete this tenant? This will also decrement the room occupancy.")) return;

    try {
      const res = await fetchWithAuth(`/api/tenant/api/tenants/tenants/${tenantId}/`, {
        method: 'DELETE'
      });

      if (!res.ok) throw new Error('Failed to delete tenant');
      fetchTenants();
      fetchRooms(); // Refresh rooms to get updated occupancy
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '3rem' }}>Loading Tenants...</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ marginBottom: '0.5rem' }}>Tenant Directory</h1>
          <p>Manage all current and past residents of the PG.</p>
        </div>
        <Button variant="primary" onClick={() => {
          setTenantForm({ id: null, name: '', phone: '', id_proof_url: '', room_id: '' });
          setIsTenantModalOpen(true);
        }}>
          <Plus size={18} style={{ marginRight: '0.5rem' }} /> Onboard Tenant
        </Button>
      </div>

      {error && (
        <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '8px', marginBottom: '2rem' }}>
          {error}
        </div>
      )}

      <Card>
        {tenants.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No tenants found. Onboard someone to get started!</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)' }}>
                <th style={{ paddingBottom: '0.75rem' }}>Name</th>
                <th style={{ paddingBottom: '0.75rem' }}>Phone</th>
                <th style={{ paddingBottom: '0.75rem' }}>Room ID</th>
                <th style={{ paddingBottom: '0.75rem' }}>Move-in Date</th>
                <th style={{ paddingBottom: '0.75rem' }}>Status</th>
                <th style={{ paddingBottom: '0.75rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map((tenant, i) => (
                <tr key={tenant.id || i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '1rem 0', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Users size={16} />
                    </div>
                    {tenant.name || 'Unknown'}
                  </td>
                  <td style={{ padding: '1rem 0' }}>{tenant.phone || 'N/A'}</td>
                  <td style={{ padding: '1rem 0' }}><span style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{tenant.room_id || 'N/A'}</span></td>
                  <td style={{ padding: '1rem 0' }}>{new Date(tenant.created_at).toLocaleDateString()}</td>
                  <td style={{ padding: '1rem 0' }}>
                    <span style={{
                      color: tenant.is_active ? 'var(--success)' : 'var(--danger)',
                      background: tenant.is_active ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '20px',
                      fontSize: '0.8rem',
                      fontWeight: '500'
                    }}>
                      {tenant.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 0', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      <button
                        onClick={() => handleEditClick(tenant)}
                        style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', padding: '0.25rem' }}
                        title="Edit Tenant"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(tenant.id)}
                        style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.25rem' }}
                        title="Delete Tenant"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Modal isOpen={isTenantModalOpen} onClose={() => setIsTenantModalOpen(false)} title={tenantForm.id ? "Edit Tenant" : "Onboard New Tenant"}>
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
            label="ID Proof URL (Optional)"
            placeholder="e.g. https://storage.com/id.pdf"
            value={tenantForm.id_proof_url}
            onChange={(e) => setTenantForm({ ...tenantForm, id_proof_url: e.target.value })}
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--text-muted)' }}>Assign Room</label>
            <select
              style={{ width: '100%', padding: '0.85rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white', outline: 'none' }}
              value={tenantForm.room_id}
              onChange={(e) => setTenantForm({ ...tenantForm, room_id: e.target.value })}
              required
            >
              <option value="">-- Select a Room --</option>
              {rooms.map(room => (
                <option
                  key={room.id}
                  value={room.id}
                  disabled={room.occupied_count >= room.capacity}
                >
                  Room {room.room_number} ({room.room_type}) - {room.capacity - room.occupied_count} beds available
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
            <Button variant="outline" onClick={() => setIsTenantModalOpen(false)} type="button">Cancel</Button>
            <Button type="submit" variant="primary" disabled={formLoading}>
              {formLoading ? 'Saving...' : (tenantForm.id ? 'Save Changes' : 'Onboard Tenant')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
