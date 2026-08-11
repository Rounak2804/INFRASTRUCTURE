import React from 'react';
import { 
  LayoutDashboard, 
  Map, 
  Building2, 
  Sliders, 
  BarChart3, 
  Camera, 
  AlertTriangle, 
  Users, 
  MessageSquare,
  Bot
} from 'lucide-react';

export default function Sidebar({ currentPage, setCurrentPage, role }) {
  const navItems = [
    { id: 'dashboard', label: 'Command Center', icon: LayoutDashboard, badge: null },
    { id: 'map', label: 'GIS Spatial Map', icon: Map, badge: 'Live' },
    { id: 'projects', label: 'Projects Registry', icon: Building2, badge: '127' },
    { id: 'simulation', label: 'What-If Simulation', icon: Sliders, badge: 'AI' },
    { id: 'analytics', label: 'State Analytics', icon: BarChart3, badge: null },
    { id: 'field-update', label: 'Field Inspector App', icon: Camera, badge: role === 'ENGINEER' ? 'Active' : null },
    { id: 'alerts', label: 'Alert Control', icon: AlertTriangle, badge: '4 Critical' },
    { id: 'contractors', label: 'Contractor Audit', icon: Users, badge: null },
    { id: 'ai-assistant', label: 'AI NL Query Assistant', icon: Bot, badge: 'Smart' },
  ];

  return (
    <aside style={{
      width: '240px',
      backgroundColor: '#111827',
      borderRight: '1px solid #374151',
      display: 'flex',
      flexDirection: 'column',
      minHeight: 'calc(100vh - 65px)',
      padding: '1rem 0.75rem'
    }}>
      <div style={{ fontSize: '0.65rem', fontWeight: 700, color: '#6b7280', padding: '0 0.5rem 0.5rem 0.5rem', letterSpacing: '0.05em' }}>
        CORE NAVIGATION
      </div>
      
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.65rem 0.75rem',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: isActive ? '#1f293d' : 'transparent',
                color: isActive ? '#3b82f6' : '#9ca3af',
                fontWeight: isActive ? 700 : 500,
                fontSize: '0.875rem',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.15s ease',
                borderLeft: isActive ? '3px solid #3b82f6' : '3px solid transparent'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <Icon size={18} color={isActive ? '#3b82f6' : '#9ca3af'} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span style={{
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  padding: '0.1rem 0.4rem',
                  borderRadius: '4px',
                  backgroundColor: item.badge.includes('Critical') ? 'rgba(239,68,68,0.2)' : 'rgba(59,130,246,0.15)',
                  color: item.badge.includes('Critical') ? '#f87171' : '#60a5fa',
                  border: item.badge.includes('Critical') ? '1px solid rgba(239,68,68,0.4)' : '1px solid rgba(59,130,246,0.3)'
                }}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Banner */}
      <div style={{
        marginTop: 'auto',
        backgroundColor: '#1f293d',
        borderRadius: '10px',
        padding: '0.85rem',
        border: '1px solid #374151'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f59e0b', fontSize: '0.75rem', fontWeight: 700, marginBottom: '0.3rem' }}>
          <AlertTriangle size={14} />
          <span>ALERT SYSTEM ACTIVE</span>
        </div>
        <p style={{ fontSize: '0.7rem', color: '#9ca3af', lineHeight: '1.2' }}>
          AI anomaly detection monitoring 127 projects across 24 districts in real time.
        </p>
      </div>
    </aside>
  );
}
