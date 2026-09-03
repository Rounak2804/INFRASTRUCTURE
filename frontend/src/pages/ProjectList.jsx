import React, { useState, useEffect, useMemo } from 'react';
import { Search, ExternalLink, ArrowUpDown } from 'lucide-react';
import { fetchProjects } from '../utils/api';

export default function ProjectList({ onNavigateToProject }) {
  const [projects, setProjects] = useState([]);
  const [statusTab, setStatusTab] = useState('ALL');
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('risk_score');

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

  const sortedProjects = useMemo(() => [...projects].sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'progress') return b.current_progress - a.current_progress;
    return b.risk_score - a.risk_score;
  }), [projects, sortBy]);

  return (
    <div className="page-stack">
      <div className="breadcrumbs"><span>Workspace</span><span>/</span><strong>Projects</strong></div>

      {/* Top Header & Search Control */}
      <div className="card-panel">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, color: 'var(--text-main)' }}>
              Project registry
            </h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: '0.25rem 0 0' }}>
              Monitor active development projects across Government of Jharkhand departments
            </p>
          </div>

          {/* Search Box */}
          <div style={{ position: 'relative', minWidth: '280px' }}>
            <Search size={16} color="#64748b" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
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
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', borderTop: '1px solid #e2e8f0', paddingTop: '0.75rem' }}>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {[
              { id: 'ALL', label: 'All projects' },
              { id: 'ON_TRACK', label: 'On track' },
              { id: 'AT_RISK', label: 'At risk' },
              { id: 'DELAYED', label: 'Delayed' }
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
                  backgroundColor: statusTab === tab.id ? 'var(--accent-blue)' : 'var(--surface-subtle)',
                  color: statusTab === tab.id ? '#ffffff' : '#64748b'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Dropdown Filters */}
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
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
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
              <ArrowUpDown size={14} /> Sort
              <select value={sortBy} onChange={event => setSortBy(event.target.value)} className="input-dark" style={{ width: 'auto', padding: '0.35rem 0.25rem' }}>
                <option value="risk_score">Highest risk</option>
                <option value="progress">Progress</option>
                <option value="name">Name</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Projects Master Table Panel */}
      <div className="card-panel" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
          <thead>
            <tr style={{ backgroundColor: '#f7f8fa', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase' }}>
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
                <td colSpan={6} style={{ padding: '2rem 1rem' }}>
                  <div className="skeleton" style={{ width: '70%', marginBottom: '0.75rem' }} />
                  <div className="skeleton" style={{ width: '45%' }} />
                </td>
              </tr>
            ) : projects.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
                  No infrastructure projects match the selected criteria.
                </td>
              </tr>
            ) : (
              sortedProjects.map((p) => (
                <tr
                  key={p.id}
                  style={{ borderBottom: '1px solid var(--border-color)' }}
                >
                  {/* Code & Name */}
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--accent-blue)' }}>{p.id}</div>
                    <div style={{ fontWeight: 700, color: '#172033' }}>{p.name}</div>
                    <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{p.category}</div>
                  </td>

                  {/* District & Dept */}
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <div style={{ fontWeight: 600, color: '#172033' }}>📍 {p.district}</div>
                    <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{p.department}</div>
                  </td>

                  {/* Progress Bar & Values */}
                  <td style={{ padding: '0.85rem 1rem', minWidth: '160px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.2rem' }}>
                      <span style={{ fontWeight: 700, color: p.current_progress >= p.expected_progress ? '#0f9f6e' : '#dc3f4f' }}>
                        {p.current_progress}% Actual
                      </span>
                      <span style={{ color: '#64748b' }}>{p.expected_progress}% Exp</span>
                    </div>
                    <div style={{ height: '6px', backgroundColor: '#f7f8fa', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%',
                        width: `${p.current_progress}%`,
                        backgroundColor: p.status === 'ON_TRACK' ? '#0f9f6e' : (p.status === 'AT_RISK' ? '#c47b08' : '#dc3f4f'),
                        borderRadius: '4px'
                      }} />
                    </div>
                  </td>

                  {/* Budget */}
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <div style={{ fontWeight: 700, color: '#172033' }}>₹{p.allocated_budget} Cr</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--accent-blue)' }}>Spent: ₹{p.spent_budget} Cr</div>
                  </td>

                  {/* Status & Risk */}
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <span className={p.status === 'ON_TRACK' ? 'badge-green' : (p.status === 'AT_RISK' ? 'badge-yellow' : 'badge-red')} style={{ marginRight: '0.4rem' }}>
                      {p.status.replace('_', ' ')}
                    </span>
                    <span style={{ fontSize: '0.7rem', color: p.risk_score >= 70 ? '#dc3f4f' : '#64748b', fontWeight: 700 }}>
                      Risk {p.risk_score}/100
                    </span>
                  </td>

                  {/* Action Button */}
                  <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                    <button
                      className="btn-secondary"
                      style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
                      onClick={() => onNavigateToProject(p)}
                    >
                      Open project <ExternalLink size={12} />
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
