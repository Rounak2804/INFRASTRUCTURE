import React, { useState, useEffect } from 'react';
import { Sliders, RefreshCw, ArrowRight, Activity, TrendingDown, CheckCircle2 } from 'lucide-react';
import { fetchProjects, runSimulation } from '../utils/api';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function Simulation({ initialProject }) {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(initialProject?.id || 'PRJ-JH-2026-001');
  const [workforceAdj, setWorkforceAdj] = useState(25); // +25 workers
  const [budgetAdj, setBudgetAdj] = useState(0.0); // +0 Cr
  const [rainDays, setRainDays] = useState(0); // 0 heavy rain days
  
  const [simResult, setSimResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProjects().then(data => setProjects(data.projects || []));
  }, []);

  useEffect(() => {
    if (selectedProjectId) {
      executeSimulation();
    }
  }, [selectedProjectId, workforceAdj, budgetAdj, rainDays]);

  async function executeSimulation() {
    setLoading(true);
    try {
      const res = await runSimulation({
        project_id: selectedProjectId,
        workforce_adjustment: Number(workforceAdj),
        budget_adjustment: Number(budgetAdj),
        heavy_rainfall_days: Number(rainDays)
      });
      setSimResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const activeProj = projects.find(p => p.id === selectedProjectId) || initialProject || {};
  const res = simResult?.results || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      {/* Top Banner */}
      <div className="card-panel">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#8b5cf6', fontWeight: 800, fontSize: '0.8rem' }}>
              <Sliders size={18} /> WHAT-IF DECISION INTELLIGENCE SIMULATOR
            </div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0.2rem 0', color: '#f3f4f6' }}>
              Interactive Intervention & Forecast Sandbox
            </h2>
            <p style={{ fontSize: '0.8rem', color: '#9ca3af', margin: 0 }}>
              Simulate the impact of labor mobilization, budget augmentation, and weather disruptions on completion deadlines.
            </p>
          </div>

          {/* Project Selector */}
          <div style={{ minWidth: '280px' }}>
            <label style={{ fontSize: '0.75rem', color: '#9ca3af', display: 'block', marginBottom: '0.25rem' }}>Select Target Project:</label>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="input-dark"
              style={{ fontWeight: 600 }}
            >
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.id} - {p.name} ({p.district})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Split Layout: Controls vs Live Simulation Output */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: '1.5rem' }}>
        
        {/* Left Column: Interactive Sliders Controls */}
        <div className="card-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f3f4f6', margin: 0 }}>
            Scenario Variable Controls
          </h3>

          {/* 1. Workforce Slider */}
          <div style={{ backgroundColor: '#111827', padding: '1rem', borderRadius: '8px', border: '1px solid #374151' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f3f4f6' }}>
                👷 Labor Mobilization Adjustment
              </label>
              <span style={{ fontSize: '0.85rem', fontWeight: 800, color: workforceAdj >= 0 ? '#34d399' : '#f87171' }}>
                {workforceAdj >= 0 ? `+${workforceAdj}` : workforceAdj} Workers
              </span>
            </div>
            <input
              type="range"
              min="-25"
              max="60"
              step="5"
              value={workforceAdj}
              onChange={(e) => setWorkforceAdj(e.target.value)}
              style={{ width: '100%', accentColor: '#3b82f6', cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#9ca3af', marginTop: '0.3rem' }}>
              <span>-25 (Labor Strike/Shortage)</span>
              <span>Baseline: {activeProj.workforce || 45}</span>
              <span>+60 (Max Deployment)</span>
            </div>
          </div>

          {/* 2. Budget Slider */}
          <div style={{ backgroundColor: '#111827', padding: '1rem', borderRadius: '8px', border: '1px solid #374151' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f3f4f6' }}>
                💰 Budget Injection / Cut
              </label>
              <span style={{ fontSize: '0.85rem', fontWeight: 800, color: budgetAdj >= 0 ? '#60a5fa' : '#f87171' }}>
                {budgetAdj >= 0 ? `+₹${budgetAdj} Cr` : `-₹${Math.abs(budgetAdj)} Cr`}
              </span>
            </div>
            <input
              type="range"
              min="-15"
              max="35"
              step="2.5"
              value={budgetAdj}
              onChange={(e) => setBudgetAdj(e.target.value)}
              style={{ width: '100%', accentColor: '#06b6d4', cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#9ca3af', marginTop: '0.3rem' }}>
              <span>-₹15 Cr (Cut)</span>
              <span>Base: ₹{activeProj.allocated_budget || 85} Cr</span>
              <span>+₹35 Cr (Injection)</span>
            </div>
          </div>

          {/* 3. Weather Slider */}
          <div style={{ backgroundColor: '#111827', padding: '1rem', borderRadius: '8px', border: '1px solid #374151' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f3f4f6' }}>
                🌧 Heavy Monsoon / Rain Disruption
              </label>
              <span style={{ fontSize: '0.85rem', fontWeight: 800, color: rainDays > 0 ? '#f59e0b' : '#34d399' }}>
                {rainDays} Days Disruption
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="45"
              step="5"
              value={rainDays}
              onChange={(e) => setRainDays(e.target.value)}
              style={{ width: '100%', accentColor: '#f59e0b', cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#9ca3af', marginTop: '0.3rem' }}>
              <span>0 Days (Normal)</span>
              <span>30 Days Monsoon</span>
              <span>45 Days Severe Flood</span>
            </div>
          </div>

          <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => { setWorkforceAdj(0); setBudgetAdj(0); setRainDays(0); }}>
            <RefreshCw size={14} /> Reset Scenario to Baseline
          </button>
        </div>

        {/* Right Column: Live Simulation Outcome & Trajectory Chart */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Key Simulation Outcome Banner Cards */}
          <div className="card-panel" style={{ backgroundColor: '#1e293b', border: '1px solid #3b82f6' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#60a5fa', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
              Simulated Forecast Outcome
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              
              {/* Baseline vs Simulated Date */}
              <div style={{ backgroundColor: '#111827', padding: '1rem', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Baseline Delay</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f87171' }}>
                  {res.baseline_delay_days || 50} Days
                </div>
                <div style={{ fontSize: '0.72rem', color: '#9ca3af', marginTop: '0.2rem' }}>
                  Completion: {res.baseline_completion_date || '2027-02-19'}
                </div>
              </div>

              {/* Simulated Improved Date */}
              <div style={{ backgroundColor: '#111827', padding: '1rem', borderRadius: '8px', border: '1px solid #10b981' }}>
                <div style={{ fontSize: '0.75rem', color: '#34d399', fontWeight: 700 }}>Simulated Scenario</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#34d399' }}>
                  {res.simulated_delay_days || 14} Days
                </div>
                <div style={{ fontSize: '0.72rem', color: '#34d399', marginTop: '0.2rem' }}>
                  Completion: {res.simulated_completion_date || '2026-11-15'}
                </div>
              </div>

            </div>

            {/* Delay Reduction Callout */}
            <div style={{
              marginTop: '1rem',
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              borderRadius: '8px',
              padding: '0.75rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#34d399' }}>
                <TrendingDown size={20} />
                <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                  INTERVENTION GAIN: {res.delay_reduction_days || 36} DAYS RECOVERED!
                </span>
              </div>
              <span className="badge-green">
                Risk Score Drops: {res.simulated_risk_score}/100
              </span>
            </div>
          </div>

          {/* Trajectory Comparison Line Chart */}
          <div className="card-panel">
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f3f4f6', marginBottom: '0.25rem' }}>
              Progress Trajectory Comparison (Baseline vs Simulated)
            </h3>
            <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '1rem' }}>
              6-Month projected completion curve comparison
            </p>

            <div style={{ height: '220px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={simResult?.trajectory || []}>
                  <XAxis dataKey="month" stroke="#9ca3af" fontSize={11} />
                  <YAxis stroke="#9ca3af" fontSize={11} domain={[0, 100]} />
                  <Tooltip contentStyle={{ backgroundColor: '#1f293d', borderColor: '#374151', color: '#f3f4f6', borderRadius: '8px' }} />
                  <Legend />
                  <Line type="monotone" dataKey="target_progress" name="Planned Target %" stroke="#9ca3af" strokeDasharray="5 5" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="baseline_progress" name="Baseline Progress %" stroke="#ef4444" strokeWidth={2.5} />
                  <Line type="monotone" dataKey="simulated_progress" name="Simulated Scenario %" stroke="#10b981" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
