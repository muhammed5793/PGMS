import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Home, LogOut, Settings, Bell, ClipboardList, Utensils, Users, IndianRupee, Clock } from 'lucide-react';
import { getUserDetails } from '../utils/api';

export default function Layout() {
  const navigate = useNavigate();
  const [userRole, setUserRole] = useState('');
  const [isTenant, setIsTenant] = useState(false);

  useEffect(() => {
    const user = getUserDetails();
    if (user && user.role) {
      setUserRole(user.role.replace('_', ' '));
      setIsTenant(user.role === 'TENANT');
    }
  }, []);

  const handleLogout = () => {
    // Securely clear authentication tokens
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    // Redirect to login screen
    navigate('/login');
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div style={{ padding: '0 1rem', marginBottom: '2rem' }}>
          <h2 style={{ background: 'linear-gradient(135deg, var(--primary), var(--accent))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            PGMS
          </h2>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
          <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
            <Home size={20} />
            Dashboard
          </NavLink>
          {!isTenant && (
            <NavLink to="/tenants" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
              <Users size={20} />
              Tenants
            </NavLink>
          )}
          {!isTenant && (
            <NavLink to="/rooms" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
              <ClipboardList size={20} />
              Rooms
            </NavLink>
          )}
          <NavLink to="/invoices" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
            <IndianRupee size={20} />
            Invoices
          </NavLink>
          <NavLink to="/attendance" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
            <Clock size={20} />
            Attendance
          </NavLink>
          <NavLink to="/mess" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
            <Utensils size={20} />
            Mess
          </NavLink>
          <NavLink to="/complaints" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
            <Bell size={20} />
            Complaints
          </NavLink>
          {!isTenant && (
            <NavLink to="/settings" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
              <Settings size={20} />
              Settings
            </NavLink>
          )}
        </nav>

        <button className="sidebar-link" onClick={handleLogout} style={{ background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', width: '100%', marginTop: 'auto' }}>
          <LogOut size={20} />
          Logout
        </button>
      </aside>

      <main className="content animate-fade-in">
        <header style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2rem' }}>
          <div className="glass-panel" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '1rem', borderRadius: '30px' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Welcome, {userRole}</span>
            <div style={{ width: '35px', height: '35px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
              {userRole.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  );
}
