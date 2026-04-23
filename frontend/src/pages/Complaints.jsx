import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Button from '../components/Button';
import { fetchWithAuth, getUserDetails } from '../utils/api';
import { AlertCircle, CheckCircle, Clock, FileText, Trash2 } from 'lucide-react';

export default function Complaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal State
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false);
  const [complaintForm, setComplaintForm] = useState({ tenant_id: '', category: 'OTHER', priority: 'NORMAL', description: '' });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const user = getUserDetails();
  const isTenant = user?.role === 'TENANT';

  const fetchComplaints = async () => {
    try {
      const response = await fetchWithAuth('/api/complaint/api/complaints/complaints/');
      if (!response.ok) throw new Error('Failed to fetch complaints');
      const data = await response.json();
      // Sort by priority (URGENT first) then created_at
      const sortedData = data.sort((a, b) => {
        if (a.priority === 'URGENT' && b.priority !== 'URGENT') return -1;
        if (a.priority !== 'URGENT' && b.priority === 'URGENT') return 1;
        return new Date(b.created_at) - new Date(a.created_at);
      });
      setComplaints(sortedData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleLogComplaint = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    try {
      const payload = {
        ...complaintForm,
        pg_id: user?.pg_id || '00000000-0000-0000-0000-000000000000',
        status: 'OPEN'
      };

      const res = await fetchWithAuth('/api/complaint/api/complaints/complaints/', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || JSON.stringify(errData) || 'Failed to log complaint');
      }

      setIsComplaintModalOpen(false);
      setComplaintForm({ tenant_id: '', category: 'OTHER', priority: 'NORMAL', description: '' });
      fetchComplaints(); // Refresh the list
    } catch (err) {
      setFormError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteClick = async (id) => {
    if (!window.confirm("Are you sure you want to delete this complaint?")) return;
    try {
      const res = await fetchWithAuth(`/api/complaint/api/complaints/complaints/${id}/`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete complaint');
      fetchComplaints();
    } catch (err) {
      alert(err.message);
    }
  };

  const getPriorityBadge = (priority) => {
    if (priority === 'URGENT') {
      return <span style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }}>URGENT</span>;
    }
    return <span style={{ background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold' }}>NORMAL</span>;
  };

  const getStatusBadge = (status) => {
    if (status === 'RESOLVED') {
      return <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--success)', fontSize: '0.85rem' }}><CheckCircle size={14} /> Resolved</span>;
    }
    if (status === 'IN_PROGRESS') {
      return <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--warning)', fontSize: '0.85rem' }}><Clock size={14} /> In Progress</span>;
    }
    return <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--danger)', fontSize: '0.85rem' }}><AlertCircle size={14} /> Open</span>;
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '3rem' }}>Loading Complaints...</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ marginBottom: '0.5rem' }}>Complaints Tracker</h1>
          <p>Review and resolve maintenance issues raised by tenants.</p>
        </div>
        <Button variant="primary" onClick={() => setIsComplaintModalOpen(true)}>
          <FileText size={18} style={{ marginRight: '0.5rem' }} /> Log Complaint
        </Button>
      </div>

      {error && (
        <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '8px', marginBottom: '2rem' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {complaints.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No complaints found.</p>
        ) : (
          complaints.map((complaint, index) => (
            <Card key={complaint.id || index} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                    <AlertCircle size={24} color={complaint.priority === 'URGENT' ? 'var(--danger)' : 'var(--text-muted)'} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                      <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{complaint.category.replace('_', ' ')}</h3>
                      {getPriorityBadge(complaint.priority)}
                    </div>
                    <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      Tenant ID: {complaint.tenant_id} • Reported on {new Date(complaint.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div>
                  {getStatusBadge(complaint.status)}
                </div>
              </div>

              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '8px', borderLeft: complaint.priority === 'URGENT' ? '3px solid var(--danger)' : '3px solid var(--primary)' }}>
                <p style={{ margin: 0, color: 'var(--text-main)' }}>"{complaint.description}"</p>
              </div>

              {!isTenant && complaint.status !== 'RESOLVED' && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '0.5rem' }}>
                  <Button style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                    Update Status
                  </Button>
                  <Button
                    variant="primary"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                    onClick={async () => {
                      try {
                        const res = await fetchWithAuth(`/api/complaint/api/complaints/complaints/${complaint.id}/`, {
                          method: 'PATCH',
                          body: JSON.stringify({ status: 'RESOLVED' })
                        });
                        if (!res.ok) throw new Error('Failed to resolve complaint');
                        fetchComplaints();
                      } catch (err) {
                        alert(err.message);
                      }
                    }}
                  >
                    Mark Resolved
                  </Button>
                </div>
              )}
              {!isTenant && complaint.status === 'RESOLVED' && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                  <button
                    onClick={() => handleDeleteClick(complaint.id)}
                    style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                    title="Delete Complaint"
                  >
                    <Trash2 size={16} /> Delete
                  </button>
                </div>
              )}
            </Card>
          ))
        )}
      </div>

      <Modal isOpen={isComplaintModalOpen} onClose={() => setIsComplaintModalOpen(false)} title="Log New Complaint">
        <form onSubmit={handleLogComplaint}>
          {formError && (
            <div style={{ padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.875rem' }}>
              {formError}
            </div>
          )}
          <Input
            label="Tenant ID"
            placeholder="Enter UUID"
            value={complaintForm.tenant_id}
            onChange={(e) => setComplaintForm({ ...complaintForm, tenant_id: e.target.value })}
            required
          />

          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Category</label>
              <select
                value={complaintForm.category}
                onChange={(e) => setComplaintForm({ ...complaintForm, category: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '8px',
                  color: 'white',
                  outline: 'none'
                }}
              >
                <option value="PLUMBING" style={{ color: 'black' }}>Plumbing</option>
                <option value="ELECTRICAL" style={{ color: 'black' }}>Electrical</option>
                <option value="CLEANING" style={{ color: 'black' }}>Cleaning</option>
                <option value="OTHER" style={{ color: 'black' }}>Other</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Priority</label>
              <select
                value={complaintForm.priority}
                onChange={(e) => setComplaintForm({ ...complaintForm, priority: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: '8px',
                  color: 'white',
                  outline: 'none'
                }}
              >
                <option value="NORMAL" style={{ color: 'black' }}>Normal</option>
                <option value="URGENT" style={{ color: 'black' }}>Urgent</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Description</label>
            <textarea
              value={complaintForm.description}
              onChange={(e) => setComplaintForm({ ...complaintForm, description: e.target.value })}
              required
              rows={4}
              style={{
                width: '100%',
                padding: '0.75rem',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--glass-border)',
                borderRadius: '8px',
                color: 'white',
                outline: 'none',
                resize: 'vertical'
              }}
              placeholder="Describe the issue..."
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
            <Button variant="outline" onClick={() => setIsComplaintModalOpen(false)} type="button">Cancel</Button>
            <Button type="submit" variant="primary" disabled={formLoading}>
              {formLoading ? 'Logging...' : 'Log Complaint'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
