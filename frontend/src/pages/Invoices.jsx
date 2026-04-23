import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import { fetchWithAuth, getUserDetails } from '../utils/api';
import { IndianRupee, Download, CheckCircle, RefreshCw, Trash2 } from 'lucide-react';

export default function Invoices() {
  const [rents, setRents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const user = getUserDetails();
  const isTenant = user?.role === 'TENANT';

  const fetchRents = async () => {
    try {
      const response = await fetchWithAuth('/api/rent/api/rents/rents/');
      if (!response.ok) throw new Error('Failed to fetch invoices');
      const data = await response.json();

      // Sort so PENDING/OVERDUE is on top, then sort by due date
      const sortedData = data.sort((a, b) => {
        if (a.status !== 'PAID' && b.status === 'PAID') return -1;
        if (a.status === 'PAID' && b.status !== 'PAID') return 1;
        return new Date(b.due_date) - new Date(a.due_date);
      });
      setRents(sortedData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRents();
  }, []);

  const handleMarkPaid = async (rentId) => {
    const proofUrl = window.prompt("Enter Payment Proof URL (Optional):", "");
    if (proofUrl === null) return; // User cancelled

    try {
      const payload = { status: 'PAID' };
      if (proofUrl.trim() !== "") {
        payload.payment_proof_url = proofUrl.trim();
      }

      const response = await fetchWithAuth(`/api/rent/api/rents/rents/${rentId}/`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error('Failed to update rent status');
      fetchRents(); // Refresh
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteClick = async (rentId) => {
    if (!window.confirm("Are you sure you want to delete this invoice?")) return;
    try {
      const res = await fetchWithAuth(`/api/rent/api/rents/rents/${rentId}/`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete invoice');
      fetchRents();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleGenerateBills = async () => {
    setGenerating(true);
    setError('');
    try {
      const response = await fetchWithAuth('/api/tenant/api/tenants/tenants/generate_bills/', {
        method: 'POST',
        body: JSON.stringify({ pg_id: user?.pg_id || '00000000-0000-0000-0000-000000000000' })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || 'Failed to generate bills');
      }

      const data = await response.json();
      alert(data.message || 'Bills generated successfully!');
      fetchRents();
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '3rem' }}>Loading Invoices...</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ marginBottom: '0.5rem' }}>Invoices & Rent</h1>
          <p>Track rent payments, due dates, and generate bills.</p>
        </div>
        {!isTenant && (
          <Button variant="primary" onClick={handleGenerateBills} disabled={generating}>
            {generating ? <RefreshCw size={18} className="spin" style={{ marginRight: '0.5rem' }} /> : null}
            {generating ? 'Generating...' : 'Generate Monthly Bills'}
          </Button>
        )}
      </div>

      {error && (
        <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '8px', marginBottom: '2rem' }}>
          {error}
        </div>
      )}

      <Card>
        {rents.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No invoices generated yet.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)' }}>
                <th style={{ paddingBottom: '0.75rem' }}>Tenant ID</th>
                <th style={{ paddingBottom: '0.75rem' }}>Amount</th>
                <th style={{ paddingBottom: '0.75rem' }}>Due Date</th>
                <th style={{ paddingBottom: '0.75rem' }}>Status</th>
                <th style={{ paddingBottom: '0.75rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rents.map((rent, i) => (
                <tr key={rent.id || i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '1rem 0' }}><span style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{rent.tenant_id}</span></td>
                  <td style={{ padding: '1rem 0', fontWeight: 'bold' }}>₹{rent.amount}</td>
                  <td style={{ padding: '1rem 0' }}>{new Date(rent.due_date).toLocaleDateString()}</td>
                  <td style={{ padding: '1rem 0' }}>
                    <span style={{
                      color: rent.status === 'PAID' ? 'var(--success)' : rent.status === 'OVERDUE' ? 'var(--danger)' : 'var(--warning)',
                      background: rent.status === 'PAID' ? 'rgba(16, 185, 129, 0.1)' : rent.status === 'OVERDUE' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '20px',
                      fontSize: '0.8rem',
                      fontWeight: '500'
                    }}>
                      {rent.status}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 0', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      <button style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', padding: '0.25rem' }} title="Download Invoice">
                        <Download size={18} />
                      </button>
                      {!isTenant && rent.status !== 'PAID' && (
                        <button
                          onClick={() => handleMarkPaid(rent.id)}
                          style={{ background: 'none', border: 'none', color: 'var(--success)', cursor: 'pointer', padding: '0.25rem' }}
                          title="Mark as Paid"
                        >
                          <CheckCircle size={18} />
                        </button>
                      )}
                      {!isTenant && (
                        <button
                          onClick={() => handleDeleteClick(rent.id)}
                          style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.25rem' }}
                          title="Delete Invoice"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
