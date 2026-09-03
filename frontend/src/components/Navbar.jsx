import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, Clock3, Wifi, WifiOff, UserRound, LogIn, UserPlus } from 'lucide-react';

export default function Navbar({ role, isOfflineMode, setIsOfflineMode, onOpenAuth, user, onLogout }) {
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
      <div className="header-center"><div className="header-clock"><Clock3 size={15} /><span>{time.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short' })}</span><strong>{time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</strong></div><button className={`connectivity-toggle ${isOfflineMode ? 'is-offline' : ''}`} onClick={() => setIsOfflineMode(!isOfflineMode)} title="Switch connectivity mode">{isOfflineMode ? <WifiOff size={14} /> : <Wifi size={14} />}<span>{isOfflineMode ? 'Offline queue' : 'Live data'}</span></button></div>
      <div className="account-wrapper" ref={accountRef}><button className="role-control" onClick={() => setAccountOpen(value => !value)} aria-expanded={accountOpen}><UserRound size={16} /><span className="role-label">{user?.name || 'Workspace account'}</span><strong>{role === 'ADMIN' ? 'State Admin' : role === 'OFFICER' ? 'Project Officer' : role === 'INSPECTOR' ? 'Field Inspector' : 'Contractor Manager'}</strong></button>{accountOpen && <div className="account-menu"><div className="account-menu-label">{user?.email}</div><button onClick={() => { onLogout(); setAccountOpen(false); }}><LogIn size={15} /> Log out</button><button onClick={() => { onOpenAuth('signup'); setAccountOpen(false); }}><UserPlus size={15} /> Create account</button></div>}</div>
    </header>
  );
}
