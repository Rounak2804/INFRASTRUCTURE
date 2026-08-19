import React from 'react';

export default function MetricCard({ title, value, subtext, icon: Icon, color = '#4f46e5', trend, onClick }) {
  const isPositive = trend?.startsWith('+') || trend?.includes('Track') || trend?.includes('Disbursed');
  return (
    <div className="card-panel metric-card" onClick={onClick} style={{ '--metric-color': color, cursor: onClick ? 'pointer' : 'default' }}>
      <div className="metric-card-header">
        <span className="metric-card-title">{title}</span>
        {Icon && <div className="metric-icon"><Icon size={18} /></div>}
      </div>
      <div className="metric-value">{value}</div>
      {subtext && (
        <div className="metric-subtext">
          {trend && <span className={isPositive ? 'metric-trend positive' : 'metric-trend'}>{trend}</span>}
          <span>{subtext}</span>
        </div>
      )}
      <div className="metric-accent" />
    </div>
  );
}
