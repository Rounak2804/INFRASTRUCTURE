import React from 'react';
import { Shield, Phone, Mail, MapPin, ExternalLink, Globe } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{
      backgroundColor: '#0b0f19',
      borderTop: '1px solid #374151',
      color: '#9ca3af',
      padding: '2.5rem 2rem 1.5rem 2rem',
      marginTop: '3rem',
      fontSize: '0.85rem'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '2rem',
        marginBottom: '2rem'
      }}>
        
        {/* Column 1: About Section */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.85rem' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Shield color="#ffffff" size={18} />
            </div>
            <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#f3f4f6' }}>InfraSight Jharkhand</span>
          </div>

          <p style={{ lineHeight: '1.5', color: '#9ca3af', fontSize: '0.8rem', marginBottom: '0.75rem' }}>
            InfraSight is the official real-time infrastructure monitoring and decision intelligence command center developed for the Government of Jharkhand under SIH1370. Empowering administrators to bridge financial disbursements and ground progress.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: '#60a5fa' }}>
            <Globe size={14} /> jharkhand.gov.in • SIH1370 Real-Time Monitoring
          </div>
        </div>

        {/* Column 2: Official Contact & Address */}
        <div>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#f3f4f6', marginBottom: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Government Secretariat Contact
          </h4>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.8rem' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
              <MapPin size={16} color="#ef4444" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>
                <strong style={{ color: '#f3f4f6' }}>Secretariat Address:</strong><br />
                Cabinet Secretariat & Building Construction Dept.,<br />
                Project Bhawan, Dhurwa, Ranchi, Jharkhand – 834004
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Phone size={16} color="#34d399" style={{ flexShrink: 0 }} />
              <span>
                <strong style={{ color: '#f3f4f6' }}>Control Room:</strong> +91 (0651) 2400220 / 2400221<br />
                <span style={{ color: '#34d399' }}>Toll-Free Helpline: 1800-345-6543</span>
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Mail size={16} color="#60a5fa" style={{ flexShrink: 0 }} />
              <span>
                <strong style={{ color: '#f3f4f6' }}>Email:</strong> support-infrasight@jharkhand.gov.in
              </span>
            </div>
          </div>
        </div>

        {/* Column 3: Quick Government Links */}
        <div>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#f3f4f6', marginBottom: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Department Portals
          </h4>

          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.8rem' }}>
            <li>
              <a href="https://jharkhand.gov.in" target="_blank" rel="noreferrer" style={{ color: '#9ca3af', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <ExternalLink size={12} /> Govt. of Jharkhand Official Portal
              </a>
            </li>
            <li>
              <a href="#pwd" style={{ color: '#9ca3af', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <ExternalLink size={12} /> Public Works Department (PWD) Jharkhand
              </a>
            </li>
            <li>
              <a href="#bcd" style={{ color: '#9ca3af', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <ExternalLink size={12} /> Building Construction Department (BCD)
              </a>
            </li>
            <li>
              <a href="#nic" style={{ color: '#9ca3af', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <ExternalLink size={12} /> National Informatics Centre (NIC) State Centre
              </a>
            </li>
          </ul>
        </div>

      </div>

      {/* Bottom Copyright Strip */}
      <div style={{
        borderTop: '1px solid #1f293d',
        paddingTop: '1.25rem',
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem',
        fontSize: '0.75rem'
      }}>
        <div>
          © 2026 <strong style={{ color: '#f3f4f6' }}>Government of Jharkhand</strong>. All Rights Reserved.
        </div>

        <div style={{ color: '#9ca3af' }}>
          Real-Time Monitoring of Infrastructure Development • SIH1370 Prototype
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <span style={{ cursor: 'pointer' }}>Privacy Policy</span>
          <span style={{ cursor: 'pointer' }}>Terms of Service</span>
          <span style={{ cursor: 'pointer' }}>Security Guidelines</span>
        </div>
      </div>
    </footer>
  );
}
