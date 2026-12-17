import React, { useState } from 'react';
import { X, GraduationCap, Building2, AlertCircle, ArrowRight, ShieldCheck, Briefcase } from 'lucide-react';
import { api } from '../services/api';

export function AuthModal({ isOpen, onClose, onAuthSuccess, initialMode = 'login', initialRole = 'student' }) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'register'
  const [role, setRole] = useState(initialRole); // 'student' | 'landlord'

  // Login form states
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form states
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [university, setUniversity] = useState('');
  const [company, setCompany] = useState('');
  const [businessRegNumber, setBusinessRegNumber] = useState('');
  const [taxId, setTaxId] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (mode === 'login') {
        const res = await api.auth.login(loginIdentifier, loginPassword);
        onAuthSuccess(res.user, `Welcome back, ${res.user.name}!`);
      } else {
        const payload = {
          name,
          username,
          email,
          password,
          role,
          phone,
          bio,
          university: role === 'student' ? (university || 'University of Vienna') : '',
          company: role === 'landlord' ? company : '',
          businessRegNumber: role === 'landlord' ? businessRegNumber : '',
          taxId: role === 'landlord' ? taxId : '',
          businessAddress: role === 'landlord' ? businessAddress : ''
        };

        if (role === 'landlord' && (!company || !businessRegNumber)) {
          throw new Error('Landlords must provide commercial information (Company name and Trade Register / FN number).');
        }

        const res = await api.auth.register(payload);
        onAuthSuccess(res.user, `Registered successfully as ${role === 'student' ? 'Student' : 'Landlord'}!`);
      }
      onClose();
    } catch (err) {
      setError(err.message || 'Authentication error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className={`modal-dialog ${mode === 'register' && role === 'landlord' ? 'modal-dialog-md' : ''}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
              <img
                src="/logo.png"
                alt="DormMatch"
                style={{ height: '36px', width: 'auto', objectFit: 'contain' }}
              />
            </div>
            <h3 style={{ fontSize: '1.25rem' }}>
              {mode === 'login' ? 'Log in to DormMatch' : 'Create an Account'}
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {mode === 'login'
                ? 'Sign in with your username or email address'
                : 'Register as a Student or verified Commercial Landlord'}
            </p>
          </div>
          <button id="modal-close-btn" className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {error && (
            <div style={{
              background: 'var(--danger-50)',
              color: 'var(--danger-600)',
              padding: '0.75rem',
              borderRadius: 'var(--radius-md)',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.85rem'
            }}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {mode === 'register' && (
            <>
              <label className="form-label" style={{ marginBottom: '0.5rem' }}>
                I want to register as:
              </label>
              <div className="role-tabs" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: '1.25rem' }}>
                <div
                  id="role-select-student"
                  className={`role-tab-btn ${role === 'student' ? 'active' : ''}`}
                  onClick={() => setRole('student')}
                >
                  <span className="role-tab-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <GraduationCap size={24} color={role === 'student' ? 'var(--primary-600)' : 'var(--secondary-500)'} />
                  </span>
                  <strong style={{ fontSize: '0.9rem' }}>Student</strong>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Find dorms & submit inquiries</span>
                </div>

                <div
                  id="role-select-landlord"
                  className={`role-tab-btn ${role === 'landlord' ? 'active' : ''}`}
                  onClick={() => setRole('landlord')}
                >
                  <span className="role-tab-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Building2 size={24} color={role === 'landlord' ? 'var(--primary-600)' : 'var(--secondary-500)'} />
                  </span>
                  <strong style={{ fontSize: '0.9rem' }}>Landlord</strong>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Commercial housing provider</span>
                </div>
              </div>
            </>
          )}

          <form onSubmit={handleSubmit}>
            {mode === 'login' ? (
              <>
                <div className="form-group">
                  <label className="form-label" htmlFor="login-identifier">Username or Email *</label>
                  <input
                    id="login-identifier"
                    type="text"
                    required
                    className="form-input"
                    placeholder="e.g. admin or student@univie.ac.at"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="login-password">Password *</label>
                  <input
                    id="login-password"
                    type="password"
                    required
                    className="form-input"
                    placeholder="Enter your password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                  />
                </div>
              </>
            ) : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="register-name">Full Name *</label>
                    <input
                      id="register-name"
                      type="text"
                      required
                      className="form-input"
                      placeholder={role === 'student' ? 'e.g. Lukas Weber' : 'e.g. Herr Gruber'}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="register-username">Username *</label>
                    <input
                      id="register-username"
                      type="text"
                      required
                      className="form-input"
                      placeholder="e.g. lukas99"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="register-email">Email Address *</label>
                    <input
                      id="register-email"
                      type="email"
                      required
                      className="form-input"
                      placeholder="email@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="register-password">Password *</label>
                    <input
                      id="register-password"
                      type="password"
                      required
                      className="form-input"
                      placeholder="At least 6 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                {role === 'student' && (
                  <div className="form-group">
                    <label className="form-label" htmlFor="register-uni">University / College</label>
                    <input
                      id="register-uni"
                      type="text"
                      className="form-input"
                      placeholder="e.g. University of Vienna, WU Vienna, TU Graz"
                      value={university}
                      onChange={(e) => setUniversity(e.target.value)}
                    />
                  </div>
                )}

                {role === 'landlord' && (
                  <div style={{
                    background: 'var(--primary-50)',
                    padding: '0.85rem',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--primary-100)',
                    marginBottom: '1rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--primary-800)', fontWeight: '700', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                      <Briefcase size={16} />
                      <span>Commercial & Trade Information (Gewerbeangaben) *</span>
                    </div>

                    <div className="form-group" style={{ marginBottom: '0.6rem' }}>
                      <label className="form-label" htmlFor="register-company">Company / Trade Name (Firma) *</label>
                      <input
                        id="register-company"
                        type="text"
                        required
                        className="form-input"
                        placeholder="e.g. Campus Living Real Estate GmbH"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.6rem' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" htmlFor="register-reg">Trade Register / FN Number *</label>
                        <input
                          id="register-reg"
                          type="text"
                          required
                          className="form-input"
                          placeholder="e.g. FN 498231 a"
                          value={businessRegNumber}
                          onChange={(e) => setBusinessRegNumber(e.target.value)}
                        />
                      </div>

                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" htmlFor="register-tax">Tax ID / UID-Nummer</label>
                        <input
                          id="register-tax"
                          type="text"
                          className="form-input"
                          placeholder="e.g. ATU73829104"
                          value={taxId}
                          onChange={(e) => setTaxId(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" htmlFor="register-addr">Official Business Address *</label>
                      <input
                        id="register-addr"
                        type="text"
                        required
                        className="form-input"
                        placeholder="e.g. Welthandelsplatz 1, 1020 Wien"
                        value={businessAddress}
                        onChange={(e) => setBusinessAddress(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label" htmlFor="register-phone">Phone Number (optional)</label>
                  <input
                    id="register-phone"
                    type="tel"
                    className="form-input"
                    placeholder="+43 676 1234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </>
            )}

            <button
              id="auth-submit-btn"
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '0.75rem' }}
              disabled={loading}
            >
              {loading ? (
                <span>Processing...</span>
              ) : (
                <>
                  <span>{mode === 'login' ? 'Log In' : 'Register Account'}</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Toggle Login / Register */}
          <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.85rem' }}>
            {mode === 'login' ? (
              <p>
                Don't have an account yet?{' '}
                <button
                  type="button"
                  id="toggle-mode-btn"
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                  style={{ background: 'none', border: 'none', color: 'var(--primary-600)', fontWeight: '700', cursor: 'pointer', textDecoration: 'underline' }}
                >
                  Register here as Student or Landlord
                </button>
              </p>
            ) : (
              <p>
                Already have an account?{' '}
                <button
                  type="button"
                  id="toggle-mode-btn"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  style={{ background: 'none', border: 'none', color: 'var(--primary-600)', fontWeight: '700', cursor: 'pointer', textDecoration: 'underline' }}
                >
                  Switch to Login
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
