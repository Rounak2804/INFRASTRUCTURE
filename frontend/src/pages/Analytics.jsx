import React, { useState, useEffect } from 'react';
import { BarChart3, PieChart as PieIcon, Activity } from 'lucide-react';
import { fetchAnalytics, fetchDashboardSummary } from '../utils/api';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';

export default function Analytics() {
  const [data, setData] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchAnalytics(), fetchDashboardSummary()])
      .then(([aData, sData]) => {
        setData(aData);
        setSummary(sData);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af' }}>
        <Activity size={32} className="animate-spin" color="#3b82f6" style={{ marginBottom: '1rem' }} />
        <p>Loading Statewide Executive Analytics & Risk Distribution...</p>
      </div>
    );
  }

  const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#06b6d4'];

  const riskPieData = [
    { name: 'On Track', value: summary?.kpis?.on_track || 84 },
    { name: 'At Risk', value: summary?.kpis?.at_risk || 27 },
    { name: 'Delayed', value: summary?.kpis?.delayed || 16 }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      <div className="card-panel">
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#f3f4f6', margin: 0 }}>
          Statewide Infrastructure Executive Analytics
        </h2>
        <p style={{ fontSize: '0.8rem', color: '#9ca3af', margin: 0 }}>
          High-level decision metrics, audit progress gaps, and district sector allocations
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        
        {/* District Financial vs Physical Comparison Bar Chart */}
        <div className="card-panel">
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f3f4f6', marginBottom: '0.25rem' }}>
            District Financial Disbursement vs Physical Ground Progress
          </h3>
          <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '1rem' }}>
            Comparing average financial progress % vs physical completion %
          </p>

          <div style={{ height: '260px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.district_comparison || []}>
                <XAxis dataKey="district" stroke="#9ca3af" fontSize={11} />
                <YAxis stroke="#9ca3af" fontSize={11} domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: '#1f293d', borderColor: '#374151', color: '#f3f4f6', borderRadius: '8px' }} />
                <Legend />
                <Bar dataKey="avg_financial_prog" name="Avg Financial % Disbursed" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="avg_physical_prog" name="Avg Physical % Ground Progress" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Health Risk Distribution Pie Chart */}
        <div className="card-panel">
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f3f4f6', marginBottom: '0.25rem' }}>
            Portfolio Project Risk Distribution
          </h3>
          <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '1rem' }}>
            Health breakdown of 127 infrastructure projects
          </p>

          <div style={{ height: '260px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {riskPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1f293d', borderColor: '#374151', color: '#f3f4f6', borderRadius: '8px' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
}
