import React, { useEffect, useState } from 'react';
import { ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function AuthPage({ mode = 'login', onModeChange, onComplete }) {
    const [formMode, setFormMode] = useState(mode);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('OFFICER');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const { login, signup } = useAuth();

    useEffect(() => {
        setFormMode(mode);
        setError('');
    }, [mode]);

    function changeMode(nextMode) {
        setFormMode(nextMode);
        setError('');
        onModeChange(nextMode);
    }

    function handleSubmit(event) {
        event.preventDefault();
        setError('');
        try {
            if (formMode === 'signup') signup({ name, email, password, role });
            else login(email, password);
            onComplete();
        } catch (submissionError) {
            setError(submissionError.message);
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-brand"><div className="brand-mark"><ShieldCheck size={24} /></div><strong>InfraSight</strong></div>
            <div className="auth-layout">
                <section className="auth-intro">
                    <span className="eyebrow">STATE OPERATIONS PLATFORM</span>
                    <h1>Bring every project decision into focus.</h1>
                    <p>Secure access to project health, field evidence, alerts, and infrastructure forecasts across Jharkhand.</p>
                    <div className="auth-points"><span>01</span> Live project intelligence</div>
                    <div className="auth-points"><span>02</span> Verified field updates</div>
                    <div className="auth-points"><span>03</span> Actionable risk signals</div>
                </section>
                <section className="auth-card card-panel">
                    <div className="auth-tabs"><button className={formMode === 'login' ? 'active' : ''} onClick={() => changeMode('login')}>Log in</button><button className={formMode === 'signup' ? 'active' : ''} onClick={() => changeMode('signup')}>Create account</button></div>
                    <div className="auth-heading"><h2>{formMode === 'login' ? 'Welcome back' : 'Create your workspace account'}</h2><p>{formMode === 'login' ? 'Use your registered details to continue.' : 'Set up a local account for this workspace.'}</p></div>
                    <form onSubmit={handleSubmit} className="auth-form">
                        {formMode === 'signup' && <label>Full name<input className="input-dark" value={name} onChange={event => setName(event.target.value)} required /></label>}
                        <label>Email address<input className="input-dark" type="email" value={email} onChange={event => setEmail(event.target.value)} required /></label>
                        <label>Password<div className="password-field"><input className="input-dark" type={showPassword ? 'text' : 'password'} value={password} onChange={event => setPassword(event.target.value)} minLength={6} required /><button type="button" onClick={() => setShowPassword(!showPassword)} title="Show password">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
                        {formMode === 'signup' && <label>Workspace role<select className="input-dark" value={role} onChange={event => setRole(event.target.value)}><option value="OFFICER">Project Officer</option><option value="ADMIN">State Admin</option><option value="INSPECTOR">Field Inspector</option><option value="CONTRACTOR">Contractor Manager</option></select></label>}
                        {error && <div className="auth-error">{error}</div>}
                        <button className="btn-primary auth-submit" type="submit">{formMode === 'login' ? 'Log in to InfraSight' : 'Create account'} <ArrowRight size={16} /></button>
                    </form>
                    <p className="auth-switch">{formMode === 'login' ? 'New to InfraSight?' : 'Already have an account?'} <button onClick={() => changeMode(formMode === 'login' ? 'signup' : 'login')}>{formMode === 'login' ? 'Sign up' : 'Log in'}</button></p>
                </section>
            </div>
        </div>
    );
}
