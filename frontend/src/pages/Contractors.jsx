import React, { useState, useEffect } from 'react';
import { Users, Award, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { fetchContractors } from '../utils/api';

export default function Contractors() {
  const [contractors, setContractors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContractors()
      .then(data => setContractors(data.contractors || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      <div className="card-panel">
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#172033', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Users color="#4f46e5" size={24} /> Contractor Performance & Rating Scorecards
        </h2>
        <p style={{ fontSize: '0.8rem', color: '#64748b', margin: 0 }}>
          Objective evaluation of construction agencies based on delay records, quality compliance, and budget fidelity
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>Loading contractor scorecards...</div>
        ) : contractors.map(c => (
          <div key={c.id} className="card-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
              <div>
                <span style={{ fontSize: '0.7rem', color: '#4f46e5', fontWeight: 700 }}>{c.id}</span>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#172033', margin: '0.1rem 0' }}>
                  {c.company_name}
                </h3>
                <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Contact: {c.contact_person} • {c.phone}</div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <span className={c.rating >= 75 ? 'badge-green' : 'badge-red'} style={{ fontSize: '0.85rem' }}>
                  {c.rating}/100 Rating
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', backgroundColor: '#f7f8fa', padding: '0.75rem', borderRadius: '8px', fontSize: '0.75rem', textAlign: 'center' }}>
              <div>
                <div style={{ color: '#64748b' }}>Total Projects</div>
                <div style={{ fontWeight: 800, color: '#172033', fontSize: '1.1rem' }}>{c.total_projects}</div>
              </div>

              <div>
                <div style={{ color: '#64748b' }}>Active Projects</div>
                <div style={{ fontWeight: 800, color: '#4f46e5', fontSize: '1.1rem' }}>{c.active_projects}</div>
              </div>

              <div>
                <div style={{ color: '#64748b' }}>Delayed Count</div>
                <div style={{ fontWeight: 800, color: c.delayed_projects_count > 3 ? '#dc3f4f' : '#0f9f6e', fontSize: '1.1rem' }}>
                  {c.delayed_projects_count}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
