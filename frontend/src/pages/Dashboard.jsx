import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  IndianRupee, 
  TrendingUp, 
  ArrowRight,
  ShieldAlert,
  Activity,
  MapPin
} from 'lucide-react';
import MetricCard from '../components/MetricCard';
import MapComponent from '../components/MapComponent';
import { fetchDashboardSummary, fetchProjects } from '../utils/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function Dashboard({ onNavigateToProject, onNavigateToPage }) {
  const [summary, setSummary] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [sumData, projData] = await Promise.all([
          fetchDashboardSummary(),
          fetchProjects()
        ]);
        setSummary(sumData);
        setProjects(projData.projects || []);
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
        <Activity size={32} className="animate-spin" color="#4f46e5" style={{ marginBottom: '1rem' }} />
        <p>Loading State Infrastructure Command Center Data...</p>
      </div>
    );
  }

  const kpi = summary?.kpis || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Top Banner Alert Ticker */}
      {kpi.critical_alerts_count > 0 && (
        <div style={{
          backgroundColor: 'rgba(239, 68, 68, 0.12)',
          border: '1px solid rgba(239, 68, 68, 0.4)',
          borderRadius: '10px',
          padding: '0.75rem 1.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#dc3f4f' }}>
            <ShieldAlert size={22} />
            <div>
              <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>CRITICAL ANOMALY ALERT:</span>
              <span style={{ fontSize: '0.85rem', color: '#172033', marginLeft: '0.5rem' }}>
                Government Engineering College, Ranchi spent 82% budget (₹69.7 Cr) vs only 43% physical progress (+28% delay gap).
              </span>
            </div>
          </div>
          <button 
            className="btn-primary" 
            style={{ backgroundColor: '#dc3f4f', fontSize: '0.75rem', padding: '0.35rem 0.75rem' }}
            onClick={() => onNavigateToProject({ id: 'PRJ-JH-2026-001' })}
          >
            Inspect Anomaly →
          </button>
        </div>
      )}

      {/* KPI Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
        <MetricCard
          title="Total Projects"
          value={kpi.total_projects || 127}
          subtext="across 24 districts"
          icon={Building2}
          color="#4f46e5"
          trend="+12 New"
        />
        <MetricCard
          title="On Track"
          value={kpi.on_track || 84}
          subtext="meeting milestones"
          icon={CheckCircle2}
          color="#0f9f6e"
          trend="66.1%"
        />
        <MetricCard
          title="At Risk"
          value={kpi.at_risk || 27}
          subtext="requiring monitoring"
          icon={AlertTriangle}
          color="#c47b08"
          trend="21.2%"
        />
        <MetricCard
          title="Delayed"
          value={kpi.delayed || 16}
          subtext="critical interventions"
          icon={Clock}
          color="#dc3f4f"
          trend="12.7%"
        />
        <MetricCard
          title="Total Budget"
          value={`₹${kpi.total_budget_cr || 842} Cr`}
          subtext={`Spent: ₹${kpi.spent_budget_cr || 516} Cr`}
          icon={IndianRupee}
          color="#06b6d4"
          trend="61.2% Disbursed"
        />
        <MetricCard
          title="Avg Completion"
          value={`${kpi.overall_completion_pct || 58.4}%`}
          subtext="statewide physical index"
          icon={TrendingUp}
          color="#8b5cf6"
          trend="+4.2% MoM"
        />
      </div>

      {/* Main Split View: GIS Spatial Map & Priority Projects Panel */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '1.5rem', height: '480px' }}>
        
        {/* GIS Map Card */}
        <div className="card-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#172033', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <MapPin size={18} color="#4f46e5" />
                Statewide GIS Infrastructure Map
              </h3>
              <p style={{ fontSize: '0.75rem', color: '#64748b', margin: 0 }}>
                Interactive spatial view of 127 projects across Jharkhand
              </p>
            </div>
            <button className="btn-secondary" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }} onClick={() => onNavigateToPage('map')}>
              Fullscreen Map →
            </button>
          </div>
          <div style={{ flex: 1, minHeight: 0 }}>
            <MapComponent 
              projects={projects} 
              onSelectProject={(proj) => onNavigateToProject(proj)} 
            />
          </div>
        </div>

        {/* Priority Delayed Projects Needing Attention */}
        <div className="card-panel" style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '1rem', overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#dc3f4f', margin: 0 }}>
                High-Risk Delayed Projects
              </h3>
              <p style={{ fontSize: '0.75rem', color: '#64748b', margin: 0 }}>
                Projects exceeding risk threshold (Score &gt; 60)
              </p>
            </div>
            <button className="btn-secondary" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }} onClick={() => onNavigateToPage('projects')}>
              View All 127 →
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {projects.filter(p => p.status === 'DELAYED' || p.risk_score >= 60).slice(0, 6).map((proj) => (
              <div 
                key={proj.id}
                onClick={() => onNavigateToProject(proj)}
                style={{
                  backgroundColor: '#f7f8fa',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  padding: '0.75rem',
                  cursor: 'pointer',
                  transition: 'background-color 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.2rem' }}>
                    <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#4f46e5' }}>{proj.id}</span>
                    <span style={{ fontSize: '0.65rem', color: '#64748b' }}>• {proj.district}</span>
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#172033' }}>
                    {proj.name}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.2rem' }}>
                    Physical: <strong style={{ color: '#dc3f4f' }}>{proj.current_progress}%</strong> (Exp: {proj.expected_progress}%) • Budget Spent: ₹{proj.spent_budget} Cr
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div className="badge-red" style={{ fontSize: '0.65rem', marginBottom: '0.2rem' }}>
                    Risk: {proj.risk_score}/100
                  </div>
                  <ArrowRight size={16} color="#64748b" />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Lower Analytics Grid: District Distribution & Recent Updates */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        
        {/* District-wise Projects Bar Chart */}
        <div className="card-panel">
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#172033', marginBottom: '0.25rem' }}>
            District-wise Project Concentration
          </h3>
          <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '1rem' }}>
            Distribution of infrastructure development across key districts
          </p>
          <div style={{ height: '220px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary?.district_distribution || []}>
                <XAxis dataKey="district" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#172033', borderRadius: '8px' }}
                />
                <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]}>
                  {(summary?.district_distribution || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#4f46e5' : '#06b6d4'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Field Updates Feed */}
        <div className="card-panel">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#172033', margin: 0 }}>
                Recent Field Inspector Updates
              </h3>
              <p style={{ fontSize: '0.75rem', color: '#64748b', margin: 0 }}>
                Real-time geotagged submissions from site engineers
              </p>
            </div>
            <button className="btn-secondary" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }} onClick={() => onNavigateToPage('field-update')}>
              + Log Update
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {(summary?.recent_updates || []).map((upd) => (
              <div 
                key={upd.id}
                style={{
                  backgroundColor: '#f7f8fa',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  padding: '0.65rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#172033' }}>
                    {upd.project_name} ({upd.district})
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.15rem' }}>
                    Inspector: {upd.submitted_by_name} • Reported: <strong style={{ color: '#0f9f6e' }}>{upd.reported_progress}%</strong> (Prev: {upd.previous_progress}%)
                  </div>
                </div>

                <div style={{ textAlign: 'right', fontSize: '0.7rem', color: '#64748b' }}>
                  <div>{upd.created_at}</div>
                  <span className="badge-blue" style={{ fontSize: '0.6rem' }}>AI Verified</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
