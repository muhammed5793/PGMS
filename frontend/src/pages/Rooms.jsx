import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Button from '../components/Button';
import { fetchWithAuth, getUserDetails } from '../utils/api';
import { Plus, Users, LayoutGrid, Edit2, Trash2 } from 'lucide-react';

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal State
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [roomForm, setRoomForm] = useState({ id: null, room_number: '', room_type: 'DOUBLE', capacity: 2, price_per_bed: '' });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const user = getUserDetails();

  const fetchRooms = async () => {
    try {
      const response = await fetchWithAuth('/api/room/api/rooms/rooms/');
      if (!response.ok) throw new Error('Failed to fetch rooms');
      const data = await response.json();
      setRooms(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleAddRoom = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    try {
      const payload = {
        room_number: roomForm.room_number,
        room_type: roomForm.room_type,
        capacity: roomForm.capacity,
        price_per_bed: roomForm.price_per_bed,
        pg_id: user?.pg_id || '00000000-0000-0000-0000-000000000000'
      };

      if (!roomForm.id) {
        payload.occupied_count = 0;
      }

      const url = roomForm.id ? `/api/room/api/rooms/rooms/${roomForm.id}/` : '/api/room/api/rooms/rooms/';
      const method = roomForm.id ? 'PATCH' : 'POST';

      const res = await fetchWithAuth(url, {
        method,
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || JSON.stringify(errData) || 'Failed to save room');
      }

      setIsRoomModalOpen(false);
      setRoomForm({ id: null, room_number: '', room_type: 'DOUBLE', capacity: 2, price_per_bed: '' });
      fetchRooms(); // Refresh the list
    } catch (err) {
      setFormError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleEditClick = (room) => {
    setRoomForm({
      id: room.id,
      room_number: room.room_number,
      room_type: room.room_type,
      capacity: room.capacity,
      price_per_bed: room.price_per_bed
    });
    setIsRoomModalOpen(true);
  };

  const handleDeleteClick = async (room) => {
    if (room.occupied_count > 0) {
      alert("Cannot delete a room that is currently occupied. Please move or delete the tenants first.");
      return;
    }
    if (!window.confirm(`Are you sure you want to delete Room ${room.room_number}?`)) return;

    try {
      const res = await fetchWithAuth(`/api/room/api/rooms/rooms/${room.id}/`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete room');
      fetchRooms();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', marginTop: '3rem' }}>Loading Rooms...</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ marginBottom: '0.5rem' }}>Rooms Management</h1>
          <p>View and manage all properties and room assignments.</p>
        </div>
        <Button variant="primary" onClick={() => {
          setRoomForm({ id: null, room_number: '', room_type: 'DOUBLE', capacity: 2, price_per_bed: '' });
          setIsRoomModalOpen(true);
        }}>
          <Plus size={18} style={{ marginRight: '0.5rem' }} /> Add New Room
        </Button>
      </div>

      {error && (
        <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '8px', marginBottom: '2rem' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {rooms.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No rooms found.</p>
        ) : (
          rooms.map((room, index) => (
            <Card key={room.id || index}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ padding: '0.5rem', background: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary)', borderRadius: '8px' }}>
                    <LayoutGrid size={24} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Room {room.room_number}</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>{room.room_type} Room</p>
                  </div>
                </div>
                <span style={{
                  background: 'rgba(16, 185, 129, 0.1)',
                  color: 'var(--success)',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '20px',
                  fontSize: '0.75rem',
                  fontWeight: '500'
                }}>
                  Active
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Occupancy</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Users size={14} color="var(--primary)" />
                    {room.occupied_count} / {room.capacity}
                  </span>
                </div>
                <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    background: room.occupied_count >= room.capacity ? 'var(--danger)' : 'var(--success)',
                    width: `${(room.occupied_count / room.capacity) * 100}%`
                  }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Price per bed</span>
                  <span style={{ fontWeight: '600' }}>₹{room.price_per_bed}/mo</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <Button
                  style={{ flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)' }}
                  onClick={() => handleEditClick(room)}
                >
                  <Edit2 size={16} style={{ marginRight: '0.5rem' }} /> Edit
                </Button>
                <Button
                  style={{ flex: 1, background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.2)' }}
                  onClick={() => handleDeleteClick(room)}
                >
                  <Trash2 size={16} style={{ marginRight: '0.5rem' }} /> Delete
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      <Modal isOpen={isRoomModalOpen} onClose={() => setIsRoomModalOpen(false)} title={roomForm.id ? "Edit Room" : "Add New Room"}>
        <form onSubmit={handleAddRoom}>
          {formError && (
            <div style={{ padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.875rem' }}>
              {formError}
            </div>
          )}
          <Input
            label="Room Number"
            placeholder="e.g. 101"
            value={roomForm.room_number}
            onChange={(e) => setRoomForm({ ...roomForm, room_number: e.target.value })}
            required
          />
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
              <label style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--text-muted)' }}>Room Type</label>
              <select
                style={{ width: '100%', padding: '0.85rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white', outline: 'none' }}
                value={roomForm.room_type}
                onChange={(e) => {
                  const type = e.target.value;
                  let cap = 2;
                  if (type === 'SINGLE') cap = 1;
                  if (type === 'DOUBLE') cap = 2;
                  if (type === 'TRIPLE') cap = 3;
                  if (type === 'QUAD') cap = 4;
                  setRoomForm({ ...roomForm, room_type: type, capacity: cap });
                }}
              >
                <option value="SINGLE">Single (1 bed)</option>
                <option value="DOUBLE">2-sharing (2 beds)</option>
                <option value="TRIPLE">3-sharing (3 beds)</option>
                <option value="QUAD">4-sharing (4 beds)</option>
              </select>
            </div>
          </div>
          <Input
            label="Price per bed (₹/month)"
            type="number"
            placeholder="e.g. 10000"
            value={roomForm.price_per_bed}
            onChange={(e) => setRoomForm({ ...roomForm, price_per_bed: e.target.value })}
            required
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
            <Button variant="outline" onClick={() => setIsRoomModalOpen(false)} type="button">Cancel</Button>
            <Button type="submit" variant="primary" disabled={formLoading}>
              {formLoading ? 'Saving...' : (roomForm.id ? 'Save Changes' : 'Add Room')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
