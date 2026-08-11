import React from 'react';

export default function MetricCard({ title, value, subtext, icon: Icon, color = '#3b82f6', trend, onClick }) {
  return (
    <div 
      className="card-panel" 
      onClick={onClick}
      style={{ 
        cursor: onClick ? 'pointer' : 'default',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          {title}
        </span>
        {Icon && (
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            backgroundColor: `${color}15`,
            border: `1px solid ${color}30`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Icon size={18} color={color} />
          </div>
        )}
      </div>

      <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f3f4f6', marginBottom: '0.25rem', fontFamily: "'Outfit', sans-serif" }}>
        {value}
      </div>

      {subtext && (
        <div style={{ fontSize: '0.75rem', color: '#9ca3af', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          {trend && (
            <span style={{ 
              fontWeight: 700, 
              color: trend.startsWith('+') || trend.includes('Track') ? '#34d399' : '#f87171' 
            }}>
              {trend}
            </span>
          )}
          <span>{subtext}</span>
        </div>
      )}
      
      {/* Accent glow line */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '3px',
        background: `linear-gradient(90deg, ${color} 0%, transparent 100%)`
      }} />
    </div>
  );
}
