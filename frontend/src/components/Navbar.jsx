import React, { useState, useEffect } from 'react';
import { Shield, Clock, Wifi, WifiOff, Bell, User, ChevronDown } from 'lucide-react';

export default function Navbar({ role, setRole, isOfflineMode, setIsOfflineMode }) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header style={{
      backgroundColor: '#111827',
      borderBottom: '1px solid #374151',
      padding: '0.75rem 1.5rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 50
    }}>
      {/* Brand & Emblem */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{
          width: '42px',
          height: '42px',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
        }}>
          <Shield color="#ffffff" size={24} />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f3f4f6', margin: 0, letterSpacing: '-0.03em' }}>
              InfraSight
            </h1>
            <span style={{
              backgroundColor: '#1e293b',
              color: '#60a5fa',
              fontSize: '0.65rem',
              fontWeight: 700,
              padding: '0.15rem 0.5rem',
              borderRadius: '4px',
              border: '1px solid #3b82f6'
            }}>
              SIH1370
            </span>
          </div>
          <p style={{ fontSize: '0.75rem', color: '#9ca3af', margin: 0 }}>
            Govt. of Jharkhand • Real-Time Infrastructure Decision Intelligence
          </p>
        </div>
      </div>

      {/* Center Clock & System Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#9ca3af', fontSize: '0.85rem' }}>
          <Clock size={16} color="#3b82f6" />
          <span>{time.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}</span>
          <span style={{ color: '#f3f4f6', fontWeight: 600 }}>{time.toLocaleTimeString()}</span>
        </div>

        {/* Offline Simulation Toggle */}
        <button
          onClick={() => setIsOfflineMode(!isOfflineMode)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.35rem 0.75rem',
            borderRadius: '6px',
            fontSize: '0.75rem',
            fontWeight: 600,
            cursor: 'pointer',
            border: isOfflineMode ? '1px solid #ef4444' : '1px solid #10b981',
            backgroundColor: isOfflineMode ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
            color: isOfflineMode ? '#f87171' : '#34d399'
          }}
          title="Toggle Network Connectivity Mode for Demo"
        >
          {isOfflineMode ? <WifiOff size={14} /> : <Wifi size={14} />}
          {isOfflineMode ? 'OFFLINE SIMULATION' : 'LIVE ONLINE'}
        </button>
      </div>

      {/* Right Controls: Role & User Profile */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {/* Role Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', backgroundColor: '#1f293d', padding: '0.35rem 0.75rem', borderRadius: '8px', border: '1px solid #374151' }}>
          <User size={16} color="#9ca3af" />
          <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Role:</span>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            style={{
              backgroundColor: 'transparent',
              color: '#f3f4f6',
              border: 'none',
              fontSize: '0.8rem',
              fontWeight: 600,
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="ADMIN" style={{ background: '#1f293d' }}>State Admin (Secretary)</option>
            <option value="OFFICIAL" style={{ background: '#1f293d' }}>Project Officer (DC/Nodal)</option>
            <option value="ENGINEER" style={{ background: '#1f293d' }}>Field Inspector Engineer</option>
            <option value="CONTRACTOR" style={{ background: '#1f293d' }}>EPC Contractor Manager</option>
          </select>
        </div>
      </div>
    </header>
  );
}
