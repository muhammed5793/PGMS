import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './index.css'

// Pages
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Rooms from './pages/Rooms'
import Tenants from './pages/Tenants'
import Invoices from './pages/Invoices'
import Attendance from './pages/Attendance'
import Complaints from './pages/Complaints'
import Mess from './pages/Mess'
import Settings from './pages/Settings'
import Layout from './components/Layout'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes (nested inside Layout) */}
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tenants" element={<Tenants />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/invoices" element={<Invoices />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/complaints" element={<Complaints />} />
          <Route path="/mess" element={<Mess />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={
            <div style={{ padding: '2rem', textAlign: 'center' }}>
              <h2 style={{ marginBottom: '1rem' }}>Page not found</h2>
              <p style={{ color: 'var(--text-muted)' }}>The page you are looking for does not exist.</p>
            </div>
          } />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
