import React, { useState, useEffect } from 'react';
import { Search, Building2, ExternalLink } from 'lucide-react';
import { fetchProjects } from '../utils/api';

export default function ProjectList({ onNavigateToProject }) {
  const [projects, setProjects] = useState([]);
  const [statusTab, setStatusTab] = useState('ALL');
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, [statusTab, districtFilter, categoryFilter, searchQuery]);

  async function loadProjects() {
    setLoading(true);
    try {
      const data = await fetchProjects({
        status: statusTab,
        district: districtFilter,
        category: categoryFilter,
        search: searchQuery
      });
      setProjects(data.projects || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const districts = ["ALL", "Ranchi", "Dhanbad", "Jamshedpur", "Hazaribagh", "Deoghar", "Bokaro", "Giridih", "Dumka", "West Singhbhum", "Palamu"];
  const categories = ["ALL", "Education & Research", "Healthcare & Hospitals", "Roads & Bridges", "Water Supply & Sanitation", "Urban Infrastructure", "Power & Energy"];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      {/* Top Header & Search Control */}
      <div className="card-panel">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: '#f3f4f6' }}>
              Master Infrastructure Project Registry
            </h2>
            <p style={{ fontSize: '0.8rem', color: '#9ca3af', margin: 0 }}>
              Monitoring 127 active development projects across Government of Jharkhand departments
            </p>
          </div>

          {/* Search Box */}
          <div style={{ position: 'relative', minWidth: '280px' }}>
            <Search size={16} color="#9ca3af" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search project name or ID (e.g. PRJ-JH-2026-001)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-dark"
              style={{ paddingLeft: '2.2rem' }}
            />
          </div>
        </div>

        {/* Status Tabs & Filters Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid #374151', paddingTop: '0.75rem' }}>
          
          {/* Tabs */}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {[
              { id: 'ALL', label: 'All Projects' },
              { id: 'ON_TRACK', label: '🟢 On Track' },
              { id: 'AT_RISK', label: '🟡 At Risk' },
              { id: 'DELAYED', label: '🔴 Delayed' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setStatusTab(tab.id)}
                style={{
                  padding: '0.4rem 0.8rem',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: statusTab === tab.id ? '#3b82f6' : '#111827',
                  color: statusTab === tab.id ? '#ffffff' : '#9ca3af'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Dropdown Filters */}
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="input-dark"
              style={{ width: 'auto', fontSize: '0.75rem', padding: '0.35rem 0.65rem' }}
            >
              {districts.map(d => <option key={d} value={d}>{d === 'ALL' ? 'Filter District' : d}</option>)}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="input-dark"
              style={{ width: 'auto', fontSize: '0.75rem', padding: '0.35rem 0.65rem' }}
            >
              {categories.map(c => <option key={c} value={c}>{c === 'ALL' ? 'Filter Sector' : c}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Projects Master Table Panel */}
      <div className="card-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ backgroundColor: '#111827', borderBottom: '1px solid #374151', color: '#9ca3af', fontSize: '0.75rem', textTransform: 'uppercase' }}>
              <th style={{ padding: '0.85rem 1rem' }}>Project Code & Name</th>
              <th style={{ padding: '0.85rem 1rem' }}>District & Department</th>
              <th style={{ padding: '0.85rem 1rem' }}>Physical Progress</th>
              <th style={{ padding: '0.85rem 1rem' }}>Budget & Spent</th>
              <th style={{ padding: '0.85rem 1rem' }}>Status & Risk</th>
              <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: '#9ca3af' }}>
                  Loading matching project records...
                </td>
              </tr>
            ) : projects.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: '#9ca3af' }}>
                  No infrastructure projects match the selected criteria.
                </td>
              </tr>
            ) : (
              projects.map((p) => (
                <tr 
                  key={p.id}
                  style={{ borderBottom: '1px solid #1f293d', transition: 'background-color 0.15s' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1e293b'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  {/* Code & Name */}
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#3b82f6' }}>{p.id}</div>
                    <div style={{ fontWeight: 700, color: '#f3f4f6' }}>{p.name}</div>
                    <div style={{ fontSize: '0.72rem', color: '#9ca3af' }}>{p.category}</div>
                  </td>

                  {/* District & Dept */}
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <div style={{ fontWeight: 600, color: '#f3f4f6' }}>📍 {p.district}</div>
                    <div style={{ fontSize: '0.72rem', color: '#9ca3af' }}>{p.department}</div>
                  </td>

                  {/* Progress Bar & Values */}
                  <td style={{ padding: '0.85rem 1rem', minWidth: '160px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.2rem' }}>
                      <span style={{ fontWeight: 700, color: p.current_progress >= p.expected_progress ? '#34d399' : '#f87171' }}>
                        {p.current_progress}% Actual
                      </span>
                      <span style={{ color: '#9ca3af' }}>{p.expected_progress}% Exp</span>
                    </div>
                    <div style={{ height: '6px', backgroundColor: '#111827', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${p.current_progress}%`,
                        backgroundColor: p.status === 'ON_TRACK' ? '#10b981' : (p.status === 'AT_RISK' ? '#f59e0b' : '#ef4444'),
                        borderRadius: '4px'
                      }} />
                    </div>
                  </td>

                  {/* Budget */}
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <div style={{ fontWeight: 700, color: '#f3f4f6' }}>₹{p.allocated_budget} Cr</div>
                    <div style={{ fontSize: '0.72rem', color: '#60a5fa' }}>Spent: ₹{p.spent_budget} Cr</div>
                  </td>

                  {/* Status & Risk */}
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <span className={p.status === 'ON_TRACK' ? 'badge-green' : (p.status === 'AT_RISK' ? 'badge-yellow' : 'badge-red')} style={{ marginRight: '0.4rem' }}>
                      {p.status.replace('_', ' ')}
                    </span>
                    <span style={{ fontSize: '0.7rem', color: p.risk_score >= 70 ? '#f87171' : '#9ca3af', fontWeight: 700 }}>
                      Risk {p.risk_score}/100
                    </span>
                  </td>

                  {/* Action Button */}
                  <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                    <button 
                      className="btn-primary" 
                      style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
                      onClick={() => onNavigateToProject(p)}
                    >
                      Intelligence <ExternalLink size={12} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}
