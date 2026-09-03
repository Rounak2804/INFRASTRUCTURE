import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  IndianRupee,
  MapPin,
  TrendingUp,
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import MapComponent from '../components/MapComponent';
import MetricCard from '../components/MetricCard';
import { fetchDashboardSummary, fetchProjects } from '../utils/api';

const STATUS_COLOR = {
  ON_TRACK: '#10b981',
  AT_RISK: '#f59e0b',
  DELAYED: '#ef4444',
};

function DashboardSkeleton() {
  return (
    <div className="page-stack" aria-label="Loading dashboard">
      <div className="skeleton" style={{ width: 180 }} />
      <div className="skeleton" style={{ width: '42%', height: 34 }} />
      <div className="kpi-grid">
        {Array.from({ length: 6 }, (_, index) => <div key={index} className="card-panel skeleton skeleton-card" />)}
      </div>
    </div>
  );
}

export default function Dashboard({ onNavigateToProject, onNavigateToPage }) {
  const [summary, setSummary] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const [summaryData, projectData] = await Promise.all([
          fetchDashboardSummary(),
          fetchProjects({ page_size: 127 }),
        ]);
        setSummary(summaryData);
        setProjects(projectData.projects || []);
      } catch (err) {
        setError(err.message || 'Dashboard data could not be loaded.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) return <DashboardSkeleton />;

  const kpi = summary?.kpis || {};
  const highRiskProjects = projects
    .filter(project => project.status === 'DELAYED' || project.risk_score >= 60)
    .slice(0, 5);

  return (
    <div className="page-stack">
      <div className="breadcrumbs"><span>Workspace</span><span>/</span><strong>Overview</strong></div>

      <div className="page-heading">
        <div>
          <h1>Infrastructure overview</h1>
          <p>Portfolio health, delivery risk, budget use, and recent field activity across Jharkhand.</p>
        </div>
        <button type="button" className="btn-secondary" onClick={() => onNavigateToPage('projects')}>View all projects <ArrowRight size={15} /></button>
      </div>

      {error && <div className="error-state" role="alert">{error}</div>}

      {kpi.critical_alerts_count > 0 && (
        <div className="error-state" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <AlertTriangle size={18} />
            <span><strong>{kpi.critical_alerts_count} critical alerts.</strong> Financial and physical progress require review.</span>
          </div>
          <button type="button" className="btn-secondary" onClick={() => onNavigateToPage('alerts')}>Review alerts</button>
        </div>
      )}

      <div className="kpi-grid">
        <MetricCard title="Total projects" value={kpi.total_projects ?? 0} subtext="Across 24 districts" icon={Building2} color="#2563eb" />
        <MetricCard title="On track" value={kpi.on_track ?? 0} subtext="Meeting milestones" icon={CheckCircle2} color={STATUS_COLOR.ON_TRACK} />
        <MetricCard title="At risk" value={kpi.at_risk ?? 0} subtext="Require monitoring" icon={AlertTriangle} color={STATUS_COLOR.AT_RISK} />
        <MetricCard title="Delayed" value={kpi.delayed ?? 0} subtext="Require intervention" icon={Clock} color={STATUS_COLOR.DELAYED} />
        <MetricCard title="Total budget" value={`₹${kpi.total_budget_cr ?? 0} Cr`} subtext={`₹${kpi.spent_budget_cr ?? 0} Cr spent`} icon={IndianRupee} color="#2563eb" />
        <MetricCard title="Completion" value={`${kpi.overall_completion_pct ?? 0}%`} subtext="Average physical progress" icon={TrendingUp} color="#2563eb" />
      </div>

      <div className="content-grid">
        <section className="card-panel span-7" style={{ minHeight: 430, display: 'flex', flexDirection: 'column' }}>
          <div className="page-heading" style={{ marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MapPin size={17} color="#2563eb" /> Project map</h2>
              <p>Current project health by location.</p>
            </div>
            <button type="button" className="btn-secondary" onClick={() => onNavigateToPage('map')}>Open map</button>
          </div>
          <div style={{ flex: 1, minHeight: 320 }}>
            <MapComponent projects={projects} onSelectProject={onNavigateToProject} />
          </div>
        </section>

        <section className="card-panel span-5">
          <div className="page-heading" style={{ marginBottom: '0.5rem' }}>
            <div><h2 style={{ fontSize: '1rem' }}>Priority projects</h2><p>Highest risk items requiring attention.</p></div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {highRiskProjects.map(project => (
              <button
                key={project.id}
                type="button"
                onClick={() => onNavigateToProject(project)}
                style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', padding: '0.9rem 0', border: 0, borderBottom: '1px solid var(--border-color)', background: 'transparent', textAlign: 'left', cursor: 'pointer' }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ font: '500 0.7rem monospace', color: 'var(--text-muted)' }}>{project.id} · {project.district}</div>
                  <div style={{ marginTop: '0.2rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)' }}>{project.name}</div>
                  <div style={{ marginTop: '0.25rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{project.current_progress}% complete · ₹{project.spent_budget} Cr spent</div>
                </div>
                <span className={project.status === 'AT_RISK' ? 'badge-yellow' : 'badge-red'}><span className="status-dot-inline" />{project.risk_score}</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="content-grid">
        <section className="card-panel span-6">
          <div className="page-heading">
            <div><h2 style={{ fontSize: '1rem' }}>Projects by district</h2><p>Portfolio concentration across leading districts.</p></div>
          </div>
          <div style={{ height: 240, marginTop: '1rem' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary?.district_distribution || []}>
                <XAxis dataKey="district" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ border: 0, borderRadius: 8, boxShadow: '0 2px 8px rgba(31,41,55,.12)', fontSize: 12 }} />
                <Bar dataKey="count" fill="#2563eb" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card-panel span-6">
          <div className="page-heading">
            <div><h2 style={{ fontSize: '1rem' }}>Recent field updates</h2><p>Latest verified submissions from site teams.</p></div>
            <button type="button" className="btn-secondary" onClick={() => onNavigateToPage('field-update')}>Add update</button>
          </div>
          <div style={{ marginTop: '0.5rem' }}>
            {(summary?.recent_updates || []).map(update => (
              <div key={update.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', padding: '0.8rem 0', borderBottom: '1px solid var(--border-color)' }}>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{update.project_name}</div>
                  <div style={{ marginTop: '0.2rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{update.submitted_by_name} · {update.district}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ font: '600 0.8rem monospace', color: 'var(--status-green)' }}>{update.reported_progress}%</div>
                  <div style={{ marginTop: '0.2rem', fontSize: '0.7rem', color: 'var(--text-muted)' }}>{update.created_at}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
