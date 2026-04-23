import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input from '../components/Input';
import { fetchWithAuth, getUserDetails } from '../utils/api';
import { Utensils, Coffee, Sun, Moon } from 'lucide-react';

export default function Mess() {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [menuForm, setMenuForm] = useState({ date: new Date().toISOString().split('T')[0], breakfast: '', lunch: '', dinner: '' });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const user = getUserDetails();
  const isTenant = user?.role === 'TENANT';

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const fetchMenus = async () => {
    try {
      const response = await fetchWithAuth('/api/mess/api/mess/menus/');
      if (!response.ok) throw new Error('Failed to fetch mess menus');
      const data = await response.json();

      const today = new Date();
      // Add day_of_week and is_active
      const processedData = data.map(menu => {
        const parts = menu.date.split('-');
        const menuDate = new Date(parts[0], parts[1] - 1, parts[2]);
        return {
          ...menu,
          day_of_week: (menuDate.getDay() + 6) % 7,
          is_active: menuDate.getDate() === today.getDate() && menuDate.getMonth() === today.getMonth() && menuDate.getFullYear() === today.getFullYear()
        };
      });

      // Sort by date
      const sortedData = processedData.sort((a, b) => new Date(a.date) - new Date(b.date));
      setMenus(sortedData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenus();
  }, []);

  const handleUpdateMenu = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    try {
      const existingMenu = menus.find(m => m.date === menuForm.date);

      const payload = {
        ...menuForm,
        pg_id: user?.pg_id || '00000000-0000-0000-0000-000000000000'
      };

      let url = '/api/mess/api/mess/menus/';
      let method = 'POST';

      if (existingMenu) {
        url = `/api/mess/api/mess/menus/${existingMenu.id}/`;
        method = 'PUT';
      }

      const res = await fetchWithAuth(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || JSON.stringify(errData) || 'Failed to update menu');
      }

      setIsModalOpen(false);
      setMenuForm({ date: new Date().toISOString().split('T')[0], breakfast: '', lunch: '', dinner: '' });
      fetchMenus();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteMenu = async () => {
    const existingMenu = menus.find(m => m.date === menuForm.date);
    if (!existingMenu) return;

    if (!window.confirm(`Are you sure you want to delete the menu for ${menuForm.date}?`)) return;

    try {
      setFormLoading(true);
      const res = await fetchWithAuth(`/api/mess/api/mess/menus/${existingMenu.id}/`, {
        method: 'DELETE'
      });

      if (!res.ok) throw new Error('Failed to delete menu');

      setIsModalOpen(false);
      setMenuForm({ date: new Date().toISOString().split('T')[0], breakfast: '', lunch: '', dinner: '' });
      fetchMenus();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '3rem' }}>Loading Mess Menus...</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ marginBottom: '0.5rem' }}>Mess Menu</h1>
          <p>Manage the weekly meal schedule for all tenants.</p>
        </div>
        {!isTenant && (
          <Button variant="primary" onClick={() => setIsModalOpen(true)}>
            <Utensils size={18} style={{ marginRight: '0.5rem' }} /> Update Menu
          </Button>
        )}
      </div>

      {error && (
        <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '8px', marginBottom: '2rem' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
        {menus.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No menus found for this week.</p>
        ) : (
          menus.map((menu, index) => (
            <Card key={menu.id || index} style={{ borderTop: menu.is_active ? '3px solid var(--primary)' : '3px solid var(--glass-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--glass-border)' }}>
                <h2 style={{ margin: 0 }}>{daysOfWeek[menu.day_of_week]}</h2>
                <span style={{
                  background: menu.is_active ? 'rgba(59, 130, 246, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                  color: menu.is_active ? 'var(--primary)' : 'var(--text-muted)',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '20px',
                  fontSize: '0.75rem',
                  fontWeight: 'bold'
                }}>
                  {menu.is_active ? 'TODAY' : 'SCHEDULED'}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', color: 'var(--text-muted)' }}>
                    <Coffee size={20} />
                  </div>
                  <div>
                    <h4 style={{ margin: '0 0 0.25rem 0', color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>Breakfast</h4>
                    <p style={{ margin: 0 }}>{menu.breakfast || 'Not specified'}</p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', color: 'var(--text-muted)' }}>
                    <Sun size={20} />
                  </div>
                  <div>
                    <h4 style={{ margin: '0 0 0.25rem 0', color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>Lunch</h4>
                    <p style={{ margin: 0 }}>{menu.lunch || 'Not specified'}</p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', color: 'var(--text-muted)' }}>
                    <Moon size={20} />
                  </div>
                  <div>
                    <h4 style={{ margin: '0 0 0.25rem 0', color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>Dinner</h4>
                    <p style={{ margin: 0 }}>{menu.dinner || 'Not specified'}</p>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Update Mess Menu">
        <form onSubmit={handleUpdateMenu}>
          {formError && (
            <div style={{ padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.875rem' }}>
              {formError}
            </div>
          )}

          <Input
            label="Date"
            type="date"
            value={menuForm.date}
            onChange={(e) => {
              const selectedDate = e.target.value;
              const existingMenu = menus.find(m => m.date === selectedDate);
              if (existingMenu) {
                setMenuForm({
                  date: selectedDate,
                  breakfast: existingMenu.breakfast,
                  lunch: existingMenu.lunch,
                  dinner: existingMenu.dinner
                });
              } else {
                setMenuForm({
                  date: selectedDate,
                  breakfast: '',
                  lunch: '',
                  dinner: ''
                });
              }
            }}
            required
          />

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Breakfast</label>
            <textarea
              value={menuForm.breakfast}
              onChange={(e) => setMenuForm({ ...menuForm, breakfast: e.target.value })}
              rows={3}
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
              placeholder="E.g., Poha, Tea, Toast"
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Lunch</label>
            <textarea
              value={menuForm.lunch}
              onChange={(e) => setMenuForm({ ...menuForm, lunch: e.target.value })}
              rows={3}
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
              placeholder="E.g., Roti, Dal, Rice, Sabzi"
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Dinner</label>
            <textarea
              value={menuForm.dinner}
              onChange={(e) => setMenuForm({ ...menuForm, dinner: e.target.value })}
              rows={3}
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
              placeholder="E.g., Paratha, Paneer, Salad"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem' }}>
            <div>
              {menus.find(m => m.date === menuForm.date) && (
                <Button
                  variant="outline"
                  onClick={handleDeleteMenu}
                  type="button"
                  style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.2)' }}
                >
                  Delete Menu
                </Button>
              )}
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <Button variant="outline" onClick={() => setIsModalOpen(false)} type="button">Cancel</Button>
              <Button type="submit" variant="primary" disabled={formLoading}>
                {formLoading ? 'Saving...' : 'Save Menu'}
              </Button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
