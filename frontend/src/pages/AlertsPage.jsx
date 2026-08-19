import React, { useState, useEffect } from 'react';
import { AlertTriangle, ShieldAlert, CheckCircle2, Filter } from 'lucide-react';
import { fetchAlerts } from '../utils/api';

export default function AlertsPage({ onNavigateToProject }) {
  const [alerts, setAlerts] = useState([]);
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAlerts();
  }, [severityFilter]);

  async function loadAlerts() {
    setLoading(true);
    try {
      const data = await fetchAlerts({ severity: severityFilter });
      setAlerts(data.alerts || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      <div className="card-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#172033', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldAlert color="#dc3f4f" size={24} /> Central Risk & Anomaly Control Center
            </h2>
            <p style={{ fontSize: '0.8rem', color: '#64748b', margin: 0 }}>
              Automated anomaly detection flagging financial discrepancies, delay risk shifts, and missing site updates
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Filter size={16} color="#64748b" />
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="input-dark"
              style={{ width: 'auto', fontSize: '0.75rem', padding: '0.35rem 0.65rem' }}
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">🔴 Critical Only</option>
              <option value="WARNING">🟡 Warnings Only</option>
            </select>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>Loading alerts...</div>
        ) : alerts.map(alt => (
          <div 
            key={alt.id}
            className="card-panel"
            style={{
              backgroundColor: '#f7f8fa',
              borderLeft: alt.severity === 'CRITICAL' ? '4px solid #dc3f4f' : '4px solid #c47b08',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                <span className={alt.severity === 'CRITICAL' ? 'badge-red' : 'badge-yellow'}>
                  {alt.severity}
                </span>
                <span style={{ fontSize: '0.75rem', color: '#4f46e5', fontWeight: 700 }}>{alt.project_id}</span>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>• {alt.district} District</span>
              </div>

              <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#172033', margin: '0.2rem 0' }}>
                {alt.title}: {alt.project_name}
              </h4>
              <p style={{ fontSize: '0.8rem', color: '#64748b', margin: 0 }}>
                {alt.message}
              </p>
            </div>

            <button 
              className="btn-primary" 
              style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem' }}
              onClick={() => onNavigateToProject({ id: alt.project_id })}
            >
              Investigate Project →
            </button>
          </div>
        ))}
      </div>

    </div>
  );
}
