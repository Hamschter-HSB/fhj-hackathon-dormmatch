import React, { useState, useEffect } from 'react';
import {
  User,
  Mail,
  Phone,
  Building,
  GraduationCap,
  Shield,
  ShieldCheck,
  Building2,
  Save,
  LifeBuoy,
  Send,
  MessageSquare,
  AlertCircle,
  CheckCircle,
  CheckCircle2,
  HelpCircle,
  Clock,
  RotateCcw,
  Sparkles,
  MapPin,
  FileText
} from 'lucide-react';
import { api } from '../services/api';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
  'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=250&q=80',
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=250&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=250&q=80'
];

export function ProfileView({ currentUser, onUpdateUser, onShowToast }) {
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'support'
  const [isSaving, setIsSaving] = useState(false);
  const [isSendingTicket, setIsSendingTicket] = useState(false);
  const [ticketSuccess, setTicketSuccess] = useState(null);

  // User's Submitted Tickets State
  const [userTickets, setUserTickets] = useState([]);
  const [ticketsLoading, setTicketsLoading] = useState(false);

  // Master Data Form State
  const [formData, setFormData] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    avatar: currentUser?.avatar || '',
    bio: currentUser?.bio || '',
    university: currentUser?.university || '',
    company: currentUser?.company || '',
    businessRegNumber: currentUser?.businessRegNumber || '',
    taxId: currentUser?.taxId || '',
    businessAddress: currentUser?.businessAddress || ''
  });

  // Support Form State
  const [supportData, setSupportData] = useState({
    category: 'General Support',
    priority: 'Normal',
    subject: '',
    message: ''
  });

  // Fetch tickets submitted by current user
  const fetchUserTickets = async () => {
    if (!currentUser) return;
    setTicketsLoading(true);
    try {
      const res = await api.support.getAll({
        userId: currentUser.id,
        userEmail: currentUser.email
      });
      setUserTickets(res.tickets || []);
    } catch (err) {
      console.error('Error fetching user support tickets:', err);
    } finally {
      setTicketsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'support' && currentUser) {
      fetchUserTickets();
    }
  }, [activeTab, currentUser?.id]);

  if (!currentUser) {
    return (
      <div className="management-container" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
        <p>Please log in to view and edit your profile.</p>
      </div>
    );
  }

  const isLandlord = currentUser.role === 'landlord';
  const isStudent = currentUser.role === 'student';

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await api.auth.updateMe(formData);
      if (res.user) {
        onUpdateUser(res.user);
      }
      onShowToast('Master data and profile updated successfully!', 'success');
    } catch (err) {
      onShowToast(`Failed to update profile: ${err.message}`, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmitSupport = async (e) => {
    e.preventDefault();
    if (!supportData.subject.trim() || !supportData.message.trim()) {
      onShowToast('Please fill in both the subject and your message.', 'error');
      return;
    }

    setIsSendingTicket(true);
    try {
      const res = await api.support.sendTicket({
        ...supportData,
        userId: currentUser.id,
        userName: currentUser.name,
        userEmail: currentUser.email
      });

      setTicketSuccess(res);
      setSupportData({
        category: 'General Support',
        priority: 'Normal',
        subject: '',
        message: ''
      });
      fetchUserTickets();
      onShowToast(`Support ticket #${res.ticketId} created successfully!`, 'success');
    } catch (err) {
      onShowToast(`Error sending support inquiry: ${err.message}`, 'error');
    } finally {
      setIsSendingTicket(false);
    }
  };

  return (
    <div className="management-container" style={{ maxWidth: '1000px', margin: '2rem auto', padding: '0 1rem' }}>
      {/* Profile Header Hero Card */}
      <div
        style={{
          background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--border-color)',
          padding: '2rem',
          boxShadow: 'var(--shadow-md)',
          marginBottom: '2rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative' }}>
              <img
                src={formData.avatar || currentUser.avatar || AVATAR_PRESETS[0]}
                alt={currentUser.name}
                style={{
                  width: '90px',
                  height: '90px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '3px solid white',
                  boxShadow: 'var(--shadow-md)'
                }}
              />
              {currentUser.verified && (
                <div
                  title="Verified User"
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    background: '#22c55e',
                    color: 'white',
                    borderRadius: '50%',
                    padding: '4px',
                    display: 'flex',
                    border: '2px solid white'
                  }}
                >
                  <ShieldCheck size={14} />
                </div>
              )}
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0, color: 'var(--secondary-900)' }}>
                  {currentUser.name}
                </h2>
                <span
                  className={`user-role-pill ${
                    isStudent ? 'role-student' : currentUser.role === 'admin' ? 'role-admin' : 'role-landlord'
                  }`}
                  style={{ fontSize: '0.8rem', padding: '0.25rem 0.65rem' }}
                >
                  {isStudent && <GraduationCap size={13} style={{ display: 'inline', marginRight: '4px' }} />}
                  {isLandlord && <Building2 size={13} style={{ display: 'inline', marginRight: '4px' }} />}
                  {currentUser.role === 'admin' && <Shield size={13} style={{ display: 'inline', marginRight: '4px' }} />}
                  <span>{isStudent ? 'Student Member' : isLandlord ? 'Verified Landlord' : 'System Admin'}</span>
                </span>
              </div>

              <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <span>@{currentUser.username || currentUser.email?.split('@')[0]}</span>
                <span>•</span>
                <span>{currentUser.email}</span>
                {currentUser.phone && (
                  <>
                    <span>•</span>
                    <span>{currentUser.phone}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* User ID tag */}
          <div
            style={{
              background: 'var(--secondary-100)',
              padding: '0.4rem 0.75rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.78rem',
              color: 'var(--secondary-700)',
              fontFamily: 'monospace'
            }}
          >
            ID: {currentUser.id}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '0.75rem',
            borderTop: '1px solid var(--border-color)',
            marginTop: '1.75rem',
            paddingTop: '1.25rem',
            flexWrap: 'wrap'
          }}
        >
          <button
            id="tab-btn-masterdata"
            className={`btn ${activeTab === 'profile' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('profile')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}
          >
            <User size={16} />
            <span>Master Data & Account (Stammdaten)</span>
          </button>

          <button
            id="tab-btn-support"
            className={`btn ${activeTab === 'support' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('support')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}
          >
            <LifeBuoy size={16} />
            <span>Contact Support & Helpdesk</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: MASTER DATA FORM (STAMMDATEN)                                      */}
      {/* ========================================================================= */}
      {activeTab === 'profile' && (
        <div
          style={{
            background: 'white',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border-color)',
            padding: '2rem',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ marginBottom: '1.75rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 0.35rem', color: 'var(--secondary-900)' }}>
              Edit Master Data
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: 0 }}>
              Update your personal profile, contact information, and role-specific verification details.
            </p>
          </div>

          <form onSubmit={handleSaveProfile}>
            {/* General Information */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem', marginBottom: '1.25rem' }}>
              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                  Full Name
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    id="profile-input-name"
                    type="text"
                    className="form-input"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="e.g. Sophie Mayer"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                  Email Address
                </label>
                <input
                  id="profile-input-email"
                  type="email"
                  className="form-input"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  placeholder="sophie@university.at"
                />
              </div>

              <div className="form-group">
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                  Phone Number
                </label>
                <input
                  id="profile-input-phone"
                  type="tel"
                  className="form-input"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+43 664 1234567"
                />
              </div>
            </div>

            {/* Avatar URL & Preset Picker */}
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label" style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                Profile Avatar URL
              </label>
              <input
                id="profile-input-avatar"
                type="url"
                className="form-input"
                value={formData.avatar}
                onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                placeholder="https://..."
                style={{ marginBottom: '0.75rem' }}
              />

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>Quick Presets:</span>
                {AVATAR_PRESETS.map((preset, index) => (
                  <img
                    key={index}
                    src={preset}
                    alt={`Preset ${index + 1}`}
                    onClick={() => setFormData({ ...formData, avatar: preset })}
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      cursor: 'pointer',
                      border: formData.avatar === preset ? '2px solid var(--primary-600)' : '2px solid transparent',
                      transform: formData.avatar === preset ? 'scale(1.1)' : 'none',
                      transition: 'all 0.15s ease'
                    }}
                    title="Click to select avatar"
                  />
                ))}
              </div>
            </div>

            {/* Role-Specific Master Data */}
            {isStudent && (
              <div
                style={{
                  background: 'var(--secondary-50)',
                  padding: '1.25rem',
                  borderRadius: 'var(--radius-lg)',
                  marginBottom: '1.5rem',
                  border: '1px solid var(--border-color)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
                  <GraduationCap size={18} color="var(--primary-700)" />
                  <strong style={{ fontSize: '0.95rem', color: 'var(--secondary-900)' }}>
                    Student University Details
                  </strong>
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 600, fontSize: '0.82rem' }}>
                    University / College & Degree
                  </label>
                  <input
                    id="profile-input-university"
                    type="text"
                    className="form-input"
                    value={formData.university}
                    onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                    placeholder="e.g. WU Vienna University of Economics (BSc Business Administration)"
                  />
                </div>
              </div>
            )}

            {isLandlord && (
              <div
                style={{
                  background: 'var(--secondary-50)',
                  padding: '1.25rem',
                  borderRadius: 'var(--radius-lg)',
                  marginBottom: '1.5rem',
                  border: '1px solid var(--border-color)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <Building2 size={18} color="var(--primary-700)" />
                  <strong style={{ fontSize: '0.95rem', color: 'var(--secondary-900)' }}>
                    Commercial Landlord & Business Registration
                  </strong>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: 600, fontSize: '0.82rem' }}>
                      Company / Organization Name
                    </label>
                    <input
                      id="profile-input-company"
                      type="text"
                      className="form-input"
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      placeholder="e.g. Campus Living Real Estate GmbH"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: 600, fontSize: '0.82rem' }}>
                      Business Registration (FN)
                    </label>
                    <input
                      id="profile-input-fn"
                      type="text"
                      className="form-input"
                      value={formData.businessRegNumber}
                      onChange={(e) => setFormData({ ...formData, businessRegNumber: e.target.value })}
                      placeholder="e.g. FN 498231 a"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: 600, fontSize: '0.82rem' }}>
                      VAT Tax ID (UID / ATU)
                    </label>
                    <input
                      id="profile-input-taxid"
                      type="text"
                      className="form-input"
                      value={formData.taxId}
                      onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                      placeholder="e.g. ATU73829104"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ fontWeight: 600, fontSize: '0.82rem' }}>
                      Official Business Address
                    </label>
                    <input
                      id="profile-input-address"
                      type="text"
                      className="form-input"
                      value={formData.businessAddress}
                      onChange={(e) => setFormData({ ...formData, businessAddress: e.target.value })}
                      placeholder="e.g. Welthandelsplatz 1, 1020 Wien"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Bio / Description */}
            <div className="form-group" style={{ marginBottom: '1.75rem' }}>
              <label className="form-label" style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                About Me / Bio
              </label>
              <textarea
                id="profile-input-bio"
                className="form-input"
                rows={3}
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder="Introduce yourself or share details about your accommodation offers..."
                style={{ resize: 'vertical' }}
              />
            </div>

            {/* Submit Button */}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                id="btn-save-profile"
                type="submit"
                className="btn btn-primary"
                disabled={isSaving}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, padding: '0.75rem 1.75rem' }}
              >
                <Save size={18} />
                <span>{isSaving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: CONTACT SUPPORT & HELPDESK                                         */}
      {/* ========================================================================= */}
      {activeTab === 'support' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Support Info Cards Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
            <div
              style={{
                background: 'white',
                padding: '1.25rem',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem', color: 'var(--primary-700)' }}>
                <Phone size={20} />
                <strong style={{ fontSize: '0.95rem' }}>Telephone Hotline</strong>
              </div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--secondary-900)', marginBottom: '0.2rem' }}>
                +43 1 100200
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Mon – Fri: 08:00 – 18:00 CET (Vienna HQ)
              </div>
            </div>

            <div
              style={{
                background: 'white',
                padding: '1.25rem',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem', color: 'var(--primary-700)' }}>
                <Mail size={20} />
                <strong style={{ fontSize: '0.95rem' }}>Email Helpdesk</strong>
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--secondary-900)', marginBottom: '0.2rem' }}>
                support@dormmatch.at
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Guaranteed response within 24 hours
              </div>
            </div>

            <div
              style={{
                background: 'white',
                padding: '1.25rem',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-color)',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem', color: 'var(--primary-700)' }}>
                <Clock size={20} />
                <strong style={{ fontSize: '0.95rem' }}>Priority Handling</strong>
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--secondary-900)', marginBottom: '0.2rem' }}>
                Certified Portal Support
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                For tenancy, booking, and verification issues
              </div>
            </div>
          </div>

          {/* Ticket Success Banner */}
          {ticketSuccess && (
            <div
              style={{
                background: '#f0fdf4',
                border: '1px solid #86efac',
                padding: '1.25rem',
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '1rem'
              }}
            >
              <CheckCircle size={24} color="#16a34a" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong style={{ fontSize: '1.05rem', color: '#166534', display: 'block', marginBottom: '0.25rem' }}>
                  Support Ticket #{ticketSuccess.ticketId} Created!
                </strong>
                <p style={{ color: '#15803d', fontSize: '0.88rem', margin: 0 }}>
                  {ticketSuccess.message}
                </p>
              </div>
            </div>
          )}

          {/* My Submitted Support Tickets Section */}
          <div
            style={{
              background: 'white',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--border-color)',
              padding: '1.75rem 2rem',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '1rem',
                borderBottom: '1px solid var(--border-color)',
                paddingBottom: '1rem',
                marginBottom: '1.5rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <LifeBuoy size={22} color="var(--primary-600)" />
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 0.2rem', color: 'var(--secondary-900)' }}>
                    My Support Tickets & Inquiries
                  </h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', margin: 0 }}>
                    Track the current progress of your tickets and view responses from the DormMatch support team.
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={fetchUserTickets}
                disabled={ticketsLoading}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}
              >
                <RotateCcw size={14} className={ticketsLoading ? 'spin' : ''} />
                <span>{ticketsLoading ? 'Checking...' : 'Refresh Status'}</span>
              </button>
            </div>

            {/* Ticket List */}
            {ticketsLoading && userTickets.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                Loading your support inquiries...
              </div>
            ) : userTickets.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '2.5rem 1rem',
                  background: '#f8fafc',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px dashed var(--border-color)',
                  color: 'var(--text-muted)'
                }}
              >
                <MessageSquare size={36} style={{ opacity: 0.35, marginBottom: '0.5rem' }} />
                <p style={{ fontWeight: 600, margin: '0 0 0.25rem' }}>No Support Tickets Submitted Yet</p>
                <p style={{ fontSize: '0.85rem', margin: 0 }}>
                  If you need assistance with room verification, landlord mediation, or bookings, submit a ticket below.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {userTickets.map((ticket) => {
                  const isResolved = ticket.status === 'resolved';
                  const isInProgress = ticket.status === 'in_progress';

                  return (
                    <div
                      key={ticket.id}
                      style={{
                        background: '#ffffff',
                        border: isResolved
                          ? '1px solid #86efac'
                          : isInProgress
                          ? '1px solid #93c5fd'
                          : '1px solid #fed7aa',
                        borderRadius: 'var(--radius-lg)',
                        padding: '1.25rem 1.5rem',
                        boxShadow: 'var(--shadow-sm)',
                        transition: 'box-shadow 0.2s ease'
                      }}
                    >
                      {/* Ticket Header & Status Badge */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '0.75rem',
                          marginBottom: '0.75rem'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                          <span
                            style={{
                              fontFamily: 'monospace',
                              fontWeight: 800,
                              fontSize: '0.88rem',
                              color: 'var(--primary-700)',
                              background: 'var(--primary-50, #eff6ff)',
                              padding: '0.15rem 0.5rem',
                              borderRadius: 'var(--radius-sm)',
                              border: '1px solid var(--primary-200, #bfdbfe)'
                            }}
                          >
                            #{ticket.ticketNumber || ticket.id}
                          </span>

                          {/* Live Status Badge */}
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              padding: '0.2rem 0.65rem',
                              borderRadius: '9999px',
                              fontSize: '0.8rem',
                              fontWeight: 700,
                              background: isResolved
                                ? '#dcfce7'
                                : isInProgress
                                ? '#dbeafe'
                                : '#fef3c7',
                              color: isResolved
                                ? '#166534'
                                : isInProgress
                                ? '#1e40af'
                                : '#92400e',
                              border: `1px solid ${
                                isResolved ? '#86efac' : isInProgress ? '#93c5fd' : '#fde68a'
                              }`
                            }}
                          >
                            {isResolved ? (
                              <CheckCircle2 size={13} />
                            ) : isInProgress ? (
                              <RotateCcw size={13} />
                            ) : (
                              <Clock size={13} />
                            )}
                            {isResolved
                              ? 'Resolved (Beantwortet & Gelöst)'
                              : isInProgress
                              ? 'In Progress (In Bearbeitung)'
                              : 'Open (Wartet auf Support)'}
                          </span>

                          <span
                            style={{
                              fontSize: '0.78rem',
                              padding: '0.15rem 0.5rem',
                              borderRadius: 'var(--radius-sm)',
                              background: '#f1f5f9',
                              color: '#475569',
                              fontWeight: 600
                            }}
                          >
                            {ticket.category || 'General Support'}
                          </span>
                        </div>

                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {ticket.createdAt
                            ? new Date(ticket.createdAt).toLocaleString([], {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })
                            : ''}
                        </div>
                      </div>

                      {/* Subject */}
                      <h4
                        style={{
                          fontSize: '1.05rem',
                          fontWeight: 700,
                          margin: '0 0 0.5rem',
                          color: 'var(--secondary-900)'
                        }}
                      >
                        {ticket.subject}
                      </h4>

                      {/* User's Message */}
                      <div
                        style={{
                          background: '#f8fafc',
                          borderLeft: '3px solid var(--primary-400, #60a5fa)',
                          padding: '0.75rem 1rem',
                          borderRadius: '0 var(--radius-md) var(--radius-md) 0',
                          fontSize: '0.88rem',
                          color: '#334155',
                          lineHeight: 1.5,
                          marginBottom: ticket.adminReply ? '1rem' : '0.5rem',
                          whiteSpace: 'pre-wrap'
                        }}
                      >
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', marginBottom: '0.25rem', textTransform: 'uppercase' }}>
                          Your Message:
                        </div>
                        {ticket.message}
                      </div>

                      {/* Official Support Response */}
                      {ticket.adminReply ? (
                        <div
                          style={{
                            background: '#f0fdf4',
                            border: '1px solid #86efac',
                            borderRadius: 'var(--radius-md)',
                            padding: '1rem 1.15rem',
                            marginTop: '0.75rem'
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              flexWrap: 'wrap',
                              gap: '0.5rem',
                              marginBottom: '0.45rem'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#166534', fontWeight: 700, fontSize: '0.88rem' }}>
                              <CheckCircle2 size={16} color="#16a34a" />
                              <span>Response from DormMatch Support ({ticket.repliedBy || 'Support Team'})</span>
                            </div>
                            <span style={{ fontSize: '0.78rem', color: '#15803d' }}>
                              {ticket.repliedAt ? new Date(ticket.repliedAt).toLocaleString() : ''}
                            </span>
                          </div>
                          <div
                            style={{
                              fontSize: '0.9rem',
                              color: '#14532d',
                              lineHeight: 1.55,
                              whiteSpace: 'pre-wrap'
                            }}
                          >
                            {ticket.adminReply}
                          </div>
                        </div>
                      ) : (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontSize: '0.82rem',
                            color: '#9a3412',
                            background: '#fffbeb',
                            padding: '0.5rem 0.85rem',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid #fde68a',
                            marginTop: '0.5rem'
                          }}
                        >
                          <Clock size={14} color="#d97706" />
                          <span>
                            Our support staff is reviewing this ticket. You will see the resolution message directly here as soon as we respond.
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Support Ticket Submission Form */}
          <div
            style={{
              background: 'white',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--border-color)',
              padding: '2rem',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div style={{ marginBottom: '1.75rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 0.35rem', color: 'var(--secondary-900)' }}>
                Send a Message to Support
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: 0 }}>
                Our team is here to assist with contract questions, landlord inquiries, room verification, and platform support.
              </p>
            </div>

            <form onSubmit={handleSubmitSupport}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', marginBottom: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                    Inquiry Category
                  </label>
                  <select
                    id="support-select-category"
                    className="form-input"
                    value={supportData.category}
                    onChange={(e) => setSupportData({ ...supportData, category: e.target.value })}
                  >
                    <option value="General Support">General Support & Question</option>
                    <option value="Dorm Tenancy & Booking">Dorm Tenancy & Room Booking Issue</option>
                    <option value="Landlord & Student Mediation">Landlord / Student Mediation</option>
                    <option value="Verification & Business Info">Account Verification & Business Credentials</option>
                    <option value="Technical Issue / Bug">Technical Issue or Bug Report</option>
                    <option value="Account & Security">Account, Password & Security</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                    Priority Level
                  </label>
                  <select
                    id="support-select-priority"
                    className="form-input"
                    value={supportData.priority}
                    onChange={(e) => setSupportData({ ...supportData, priority: e.target.value })}
                  >
                    <option value="Normal">Normal (Standard 24h response)</option>
                    <option value="High">High (Move-in urgent within 48h)</option>
                    <option value="Urgent">Urgent (Immediate assistance required)</option>
                  </select>
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                  Subject
                </label>
                <input
                  id="support-input-subject"
                  type="text"
                  className="form-input"
                  value={supportData.subject}
                  onChange={(e) => setSupportData({ ...supportData, subject: e.target.value })}
                  placeholder="e.g. Question regarding lease dates for Studio 101"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '1.75rem' }}>
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                  Your Message
                </label>
                <textarea
                  id="support-input-message"
                  className="form-input"
                  rows={5}
                  value={supportData.message}
                  onChange={(e) => setSupportData({ ...supportData, message: e.target.value })}
                  placeholder="Describe your issue or question in detail so our support team can help you efficiently..."
                  required
                  style={{ resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  id="btn-submit-support"
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSendingTicket}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, padding: '0.75rem 1.75rem' }}
                >
                  <Send size={18} />
                  <span>{isSendingTicket ? 'Submitting Ticket...' : 'Submit Support Ticket'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
