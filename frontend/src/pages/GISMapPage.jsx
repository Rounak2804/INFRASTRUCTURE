import React, { useState, useEffect } from 'react';
import { Filter, RefreshCw } from 'lucide-react';
import MapComponent from '../components/MapComponent';
import { fetchMapProjects } from '../utils/api';

export default function GISMapPage({ onNavigateToProject }) {
  const [projects, setProjects] = useState([]);
  const [districtFilter, setDistrictFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMapProjects();
  }, [districtFilter, statusFilter, categoryFilter]);

  async function loadMapProjects() {
    setLoading(true);
    try {
      const data = await fetchMapProjects({
        status: statusFilter,
        district: districtFilter,
        category: categoryFilter,
        cluster: false,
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
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 100px)', gap: '1rem' }}>

      {/* Top GIS Control & Filter Bar */}
      <div className="card-panel" style={{ padding: '0.75rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <Filter size={18} color="#4f46e5" />
          <h3 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: '#172033' }}>
            GIS Spatial Intelligence Control
          </h3>
          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
            ({projects.length} markers rendered)
          </span>
        </div>

        {/* Filter Dropdowns */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>

          {/* Status Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-dark"
              style={{ width: 'auto', padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
            >
              <option value="ALL">All Health Statuses</option>
              <option value="ON_TRACK">🟢 On Track</option>
              <option value="AT_RISK">🟡 At Risk</option>
              <option value="DELAYED">🔴 Delayed</option>
            </select>
          </div>

          {/* District Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>District:</span>
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="input-dark"
              style={{ width: 'auto', padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
            >
              {districts.map(d => <option key={d} value={d}>{d === 'ALL' ? 'All 24 Districts' : d}</option>)}
            </select>
          </div>

          {/* Category Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="input-dark"
              style={{ width: 'auto', padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
            >
              {categories.map(c => <option key={c} value={c}>{c === 'ALL' ? 'All Sectors' : c}</option>)}
            </select>
          </div>

          <button className="btn-secondary" style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }} onClick={loadMapProjects}>
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Reset
          </button>
        </div>
      </div>

      {/* Fullscreen Map Canvas */}
      <div style={{ flex: 1, minHeight: 0, border: '1px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
        <MapComponent
          projects={projects}
          onSelectProject={(proj) => onNavigateToProject(proj)}
          height="100%"
        />
      </div>

    </div>
  );
}
