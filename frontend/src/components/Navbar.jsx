import React, { useEffect, useRef, useState } from 'react';
import { Moon, ShieldCheck, Sun, Clock3, Wifi, WifiOff, UserRound, LogIn, UserPlus } from 'lucide-react';

export default function Navbar({ role, setRole, isOfflineMode, setIsOfflineMode, theme, onToggleTheme, onOpenAuth }) {
  const [time, setTime] = useState(new Date());
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    function closeMenu(event) {
      if (accountRef.current && !accountRef.current.contains(event.target)) setAccountOpen(false);
    }
    document.addEventListener('mousedown', closeMenu);
    return () => document.removeEventListener('mousedown', closeMenu);
  }, []);

  return (
    <header className="app-header">
      <div className="brand-block"><div className="brand-mark"><ShieldCheck size={22} /></div><div className="brand-copy"><div className="brand-title">InfraSight <span className="brand-tag">STATE OPS</span></div><p>Jharkhand infrastructure intelligence</p></div></div>
      <div className="header-center"><div className="header-clock"><Clock3 size={15} /><span>{time.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' })}</span><strong>{time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</strong></div><button className={`connectivity-toggle ${isOfflineMode ? 'is-offline' : ''}`} onClick={() => setIsOfflineMode(!isOfflineMode)} title="Switch connectivity mode">{isOfflineMode ? <WifiOff size={14} /> : <Wifi size={14} />}<span>{isOfflineMode ? 'Offline queue' : 'Live data'}</span></button><button className="theme-toggle" onClick={onToggleTheme} title={`Switch to ${theme === 'light' ? 'night' : 'light'} mode`}>{theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}</button></div>
      <div className="account-wrapper" ref={accountRef}><button className="role-control" onClick={() => setAccountOpen(value => !value)} aria-expanded={accountOpen}><UserRound size={16} /><span className="role-label">Viewing as</span><strong>{role === 'ADMIN' ? 'State Admin' : role === 'OFFICIAL' ? 'Project Officer' : role === 'ENGINEER' ? 'Field Engineer' : 'Contractor Manager'}</strong></button>{accountOpen && <div className="account-menu"><div className="account-menu-label">Workspace access</div><button onClick={() => { onOpenAuth('login'); setAccountOpen(false); }}><LogIn size={15} /> Log in</button><button onClick={() => { onOpenAuth('signup'); setAccountOpen(false); }}><UserPlus size={15} /> Create account</button><label className="account-role-select">Role<select value={role} onChange={event => setRole(event.target.value)}><option value="ADMIN">State Admin</option><option value="OFFICIAL">Project Officer</option><option value="ENGINEER">Field Engineer</option><option value="CONTRACTOR">Contractor Manager</option></select></label></div>}</div>
    </header>
  );
}
