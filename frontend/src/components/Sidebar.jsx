import React from 'react';
import { LayoutDashboard, Map, Building2, SlidersHorizontal, BarChart3, Camera, AlertTriangle, Users, Bot, Database } from 'lucide-react';

export default function Sidebar({ currentPage, setCurrentPage, role }) {
  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'database', label: 'Database', icon: Database },
    { id: 'map', label: 'Spatial map', icon: Map, badge: 'Live' },
    { id: 'projects', label: 'Projects', icon: Building2, badge: '127' },
    { id: 'simulation', label: 'Scenario lab', icon: SlidersHorizontal, badge: 'AI' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'field-update', label: 'Field updates', icon: Camera, badge: role === 'INSPECTOR' ? 'Active' : null },
    { id: 'alerts', label: 'Alerts', icon: AlertTriangle, badge: '4' },
    { id: 'contractors', label: 'Contractors', icon: Users },
    { id: 'ai-assistant', label: 'Ask InfraSight', icon: Bot, badge: 'AI' },
  ];

  return (
    <aside className="app-sidebar">
      <div className="sidebar-caption">WORKSPACE</div>
      <nav className="sidebar-nav" aria-label="Primary navigation">
        {navItems.map(({ id, label, icon: Icon, badge }) => {
          const isActive = currentPage === id;
          return (
            <button key={id} className={`nav-button ${isActive ? 'is-active' : ''}`} onClick={() => setCurrentPage(id)} title={label}>
              <span className="nav-button-main"><Icon size={18} /><span className="nav-label">{label}</span></span>
              {badge && <span className={`nav-badge ${badge === '4' ? 'critical' : ''}`}>{badge}</span>}
            </button>
          );
        })}
      </nav>
      <div className="sidebar-status">
        <div className="sidebar-status-title"><span className="status-dot" /> System monitoring</div>
        <p className="sidebar-status-copy">127 projects across 24 districts</p>
      </div>
    </aside>
  );
}
