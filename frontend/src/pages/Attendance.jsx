import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Button from '../components/Button';
import { fetchWithAuth, getUserDetails } from '../utils/api';
import { Clock, CheckCircle, XCircle, Plus, Trash2 } from 'lucide-react';

export default function Attendance() {
  const [attendances, setAttendances] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({ tenant_id: '', date: '', status: 'PRESENT', check_in_time: '', check_out_time: '' });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const user = getUserDetails();
  const isTenant = user?.role === 'TENANT';

  const fetchAttendance = async () => {
    try {
      const response = await fetchWithAuth('/api/attendance/api/attendance/attendances/');
      if (!response.ok) throw new Error('Failed to fetch attendance logs');
      const data = await response.json();

      // Sort by date (most recent first)
      const sortedData = data.sort((a, b) => new Date(b.date) - new Date(a.date));
      setAttendances(sortedData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
    const fetchTenants = async () => {
      try {
        const res = await fetchWithAuth('/api/tenant/api/tenants/tenants/');
        if (res.ok) {
          const data = await res.json();
          setTenants(data);
        }
      } catch (err) {
        console.error("Failed to fetch tenants", err);
      }
    };
    fetchTenants();
  }, []);

  const handleAddLog = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    try {
      const payload = {
        ...form,
        pg_id: user?.pg_id || '00000000-0000-0000-0000-000000000000',
        check_in_time: form.check_in_time || null,
        check_out_time: form.check_out_time || null,
      };

      const res = await fetchWithAuth('/api/attendance/api/attendance/attendances/', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || JSON.stringify(errData) || 'Failed to add log');
      }

      setIsModalOpen(false);
      setForm({ tenant_id: '', date: '', status: 'PRESENT', check_in_time: '', check_out_time: '' });
      fetchAttendance(); // Refresh
    } catch (err) {
      setFormError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteClick = async (id) => {
    if (!window.confirm("Are you sure you want to delete this log?")) return;
    try {
      const res = await fetchWithAuth(`/api/attendance/api/attendance/attendances/${id}/`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete log');
      fetchAttendance();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '3rem' }}>Loading Attendance...</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ marginBottom: '0.5rem' }}>Daily Attendance</h1>
          <p>Monitor tenant check-in and check-out logs.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          {!isTenant && (
            <>
              <Button variant="primary" onClick={() => setIsModalOpen(true)}>
                <Plus size={18} style={{ marginRight: '0.5rem' }} /> Add Manual Log
              </Button>
              <Button variant="outline" style={{ background: 'rgba(255,255,255,0.05)' }}>
                Export Logs
              </Button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '8px', marginBottom: '2rem' }}>
          {error}
        </div>
      )}

      <Card>
        {attendances.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No attendance logs found.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)' }}>
                <th style={{ paddingBottom: '0.75rem' }}>Date</th>
                <th style={{ paddingBottom: '0.75rem' }}>Tenant ID</th>
                <th style={{ paddingBottom: '0.75rem' }}>Check In</th>
                <th style={{ paddingBottom: '0.75rem' }}>Check Out</th>
                <th style={{ paddingBottom: '0.75rem' }}>Status</th>
                {!isTenant && <th style={{ paddingBottom: '0.75rem', textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {attendances.map((log, i) => (
                <tr key={log.id || i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '1rem 0' }}>{new Date(log.date).toLocaleDateString()}</td>
                  <td style={{ padding: '1rem 0' }}><span style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{log.tenant_id}</span></td>
                  <td style={{ padding: '1rem 0' }}>
                    {log.check_in_time ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Clock size={14} color="var(--primary)" />
                        {new Date(log.check_in_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    ) : '-'}
                  </td>
                  <td style={{ padding: '1rem 0' }}>
                    {log.check_out_time ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Clock size={14} color="var(--warning)" />
                        {new Date(log.check_out_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    ) : '-'}
                  </td>
                  <td style={{ padding: '1rem 0' }}>
                    {log.status === 'PRESENT' ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--success)', fontSize: '0.85rem' }}>
                        <CheckCircle size={14} /> Present
                      </span>
                    ) : (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--danger)', fontSize: '0.85rem' }}>
                        <XCircle size={14} /> Absent
                      </span>
                    )}
                  </td>
                  {!isTenant && (
                    <td style={{ padding: '1rem 0', textAlign: 'right' }}>
                      <button
                        onClick={() => handleDeleteClick(log.id)}
                        style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.25rem' }}
                        title="Delete Log"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Manual Log">
        <form onSubmit={handleAddLog}>
          {formError && (
            <div style={{ padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.875rem' }}>
              {formError}
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--text-muted)' }}>Tenant</label>
            <select
              style={{ width: '100%', padding: '0.85rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white', outline: 'none' }}
              value={form.tenant_id}
              onChange={(e) => setForm({ ...form, tenant_id: e.target.value })}
              required
            >
              <option value="">-- Select a Tenant --</option>
              {tenants.map(tenant => (
                <option key={tenant.id} value={tenant.id} style={{ color: 'black' }}>
                  {tenant.name} (Room {tenant.room_id ? tenant.room_id.split('-')[0] : 'None'})
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Date"
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            required
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--text-muted)' }}>Status</label>
            <select
              style={{ width: '100%', padding: '0.85rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white', outline: 'none' }}
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="PRESENT" style={{ color: 'black' }}>Present</option>
              <option value="ABSENT" style={{ color: 'black' }}>Absent</option>
            </select>
          </div>
          <Input
            label="Check In Time"
            type="datetime-local"
            value={form.check_in_time}
            onChange={(e) => setForm({ ...form, check_in_time: e.target.value })}
          />
          <Input
            label="Check Out Time"
            type="datetime-local"
            value={form.check_out_time}
            onChange={(e) => setForm({ ...form, check_out_time: e.target.value })}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
            <Button variant="outline" onClick={() => setIsModalOpen(false)} type="button">Cancel</Button>
            <Button type="submit" variant="primary" disabled={formLoading}>
              {formLoading ? 'Adding...' : 'Add Log'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
