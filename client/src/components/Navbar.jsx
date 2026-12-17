import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Building,
  Building2,
  ShieldCheck,
  Shield,
  GraduationCap,
  Search,
  LogIn,
  LogOut,
  PlusCircle,
  CheckCircle,
  Menu,
  X,
  MessageSquare,
  User
} from 'lucide-react';

export function Navbar({
  currentUser,
  activeTab,
  setActiveTab,
  onOpenAuth,
  onLogout,
  onOpenCreateListing,
  searchQuery,
  setSearchQuery,
  onOpenChat,
  unreadChatCount = 0
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (tab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className="navbar" role="banner">
        <div className="nav-container">
          {/* Brand */}
          <div
            className="brand-section"
            onClick={() => handleNavClick('marketplace')}
            id="brand-logo-btn"
            style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem' }}
          >
            <img
              src="/logo.png"
              alt="DormMatch – find your fit"
              className="brand-logo-img"
            />
          </div>

          {/* Global Marketplace Search (Desktop Only) */}
          <div className="nav-search-bar desktop-only">
            <Search size={18} className="nav-search-icon" />
            <input
              id="nav-search-input"
              type="text"
              className="nav-search-input"
              placeholder="Search dorms, flats, or cities (e.g. Vienna, Graz, WU)..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeTab !== 'marketplace') {
                  setActiveTab('marketplace');
                }
              }}
            />
          </div>

          {/* Navigation Tabs (Desktop Only) */}
          <nav className="nav-tabs desktop-only" aria-label="Main Navigation">
            <button
              id="tab-btn-marketplace"
              className={`nav-tab-btn ${activeTab === 'marketplace' ? 'active' : ''}`}
              onClick={() => handleNavClick('marketplace')}
            >
              <Building size={18} />
              <span>DormFinder</span>
            </button>

            {/* Admin Dashboard: visible ONLY to Admins */}
            {currentUser && currentUser.role === 'admin' && (
              <button
                id="tab-btn-management"
                className={`nav-tab-btn ${activeTab === 'management' ? 'active' : ''}`}
                onClick={() => handleNavClick('management')}
              >
                <ShieldCheck size={18} />
                <span>Admin Dashboard</span>
              </button>
            )}

            {/* Applications / Inquiries: visible to Students and Landlords */}
            {currentUser && (currentUser.role === 'student' || currentUser.role === 'landlord') && (
              <button
                id="tab-btn-applications"
                className={`nav-tab-btn ${activeTab === 'applications' ? 'active' : ''}`}
                onClick={() => handleNavClick('applications')}
              >
                {currentUser.role === 'landlord' ? <Building2 size={18} /> : <CheckCircle size={18} />}
                <span>{currentUser.role === 'landlord' ? 'Landlord Dashboard' : 'My Dorm & Inquiries'}</span>
              </button>
            )}

            {/* Live Chat: accessible when logged in */}
            {currentUser && (
              <button
                id="tab-btn-live-chat"
                className="nav-tab-btn"
                onClick={onOpenChat}
                style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
                title="Open Live Chat with Students & Landlords"
              >
                <MessageSquare size={18} />
                <span>Live Chat</span>
                {unreadChatCount > 0 && (
                  <span
                    style={{
                      background: 'var(--danger-500, #ef4444)',
                      color: 'white',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      borderRadius: '999px',
                      padding: '0.1rem 0.45rem',
                      lineHeight: 1.2
                    }}
                  >
                    {unreadChatCount}
                  </span>
                )}
              </button>
            )}
          </nav>

          {/* Actions / Auth (Desktop Only) */}
          <div className="nav-user-actions desktop-only">
            {currentUser && (currentUser.role === 'landlord' || currentUser.role === 'admin') && (
              <button
                id="btn-create-listing-header"
                className="btn btn-primary btn-sm"
                onClick={onOpenCreateListing}
              >
                <PlusCircle size={16} />
                <span>Post Listing</span>
              </button>
            )}

            {currentUser ? (
              <div
                className={`user-profile-badge ${activeTab === 'profile' ? 'active' : ''}`}
                id="user-badge-header"
                onClick={() => handleNavClick('profile')}
                style={{
                  cursor: 'pointer',
                  border: activeTab === 'profile' ? '2px solid var(--primary-600)' : '1px solid var(--border-color)',
                  background: activeTab === 'profile' ? 'var(--primary-50)' : 'white'
                }}
                title="Click to view & edit your profile (Stammdaten)"
              >
                <img
                  src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                  alt={currentUser.name}
                  className="user-avatar-sm"
                />
                <div className="user-info-text">
                  <span className="user-name-label">{currentUser.name.split(' ')[0]}</span>
                  <div>
                    <span className={`user-role-pill ${currentUser.role === 'student' ? 'role-student' : currentUser.role === 'admin' ? 'role-admin' : 'role-landlord'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                      {currentUser.role === 'student' && <GraduationCap size={12} />}
                      {currentUser.role === 'admin' && <Shield size={12} />}
                      {currentUser.role === 'landlord' && <Building2 size={12} />}
                      <span>{currentUser.role === 'student' ? 'Student' : currentUser.role === 'admin' ? 'Admin' : 'Landlord'}</span>
                    </span>
                  </div>
                </div>
                <button
                  id="btn-logout"
                  className="btn-danger-outline btn-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onLogout();
                  }}
                  title="Log out"
                  style={{ marginLeft: '0.4rem', padding: '0.3rem 0.5rem', borderRadius: '50%' }}
                >
                  <LogOut size={14} />
                </button>
              </div>
            ) : (
              <button
                id="btn-open-login"
                className="btn btn-primary"
                onClick={onOpenAuth}
              >
                <LogIn size={18} />
                <span>Log In / Register</span>
              </button>
            )}
          </div>

          {/* Mobile Header Right Controls (Direct Login button or Post button + Burger button) */}
          <div className="mobile-nav-toggle-wrap mobile-only">
            {!currentUser ? (
              <button
                className="btn btn-primary btn-sm mobile-quick-login-btn"
                onClick={onOpenAuth}
                id="mobile-quick-login-btn"
              >
                <LogIn size={15} />
                <span>Login</span>
              </button>
            ) : (
              (currentUser.role === 'landlord' || currentUser.role === 'admin') && (
                <button
                  className="btn btn-primary btn-sm mobile-quick-post-btn"
                  onClick={onOpenCreateListing}
                  title="Post Listing"
                >
                  <PlusCircle size={15} />
                  <span>Post</span>
                </button>
              )
            )}

            <button
              id="mobile-burger-btn"
              className="burger-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle mobile menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu - Rendered via React Portal directly into body to escape header clipping */}
      {mobileMenuOpen && typeof document !== 'undefined' && createPortal(
        <div className="mobile-drawer-overlay" onClick={() => setMobileMenuOpen(false)}>
          <div
            className="mobile-drawer"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            {/* Drawer Top Header with Logo & Close Button */}
            <div className="mobile-drawer-header">
              <img
                src="/logo.png"
                alt="DormMatch"
                style={{ height: '36px', width: 'auto', objectFit: 'contain' }}
              />
              <button
                className="modal-close-btn"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>

            {/* Mobile Search */}
            <div className="mobile-search-section">
              <div className="nav-search-bar" style={{ width: '100%', maxWidth: '100%' }}>
                <Search size={18} className="nav-search-icon" />
                <input
                  type="text"
                  className="nav-search-input"
                  placeholder="Search dorms, flats, cities..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (activeTab !== 'marketplace') {
                      setActiveTab('marketplace');
                    }
                  }}
                />
              </div>
            </div>

            {/* Mobile Navigation List */}
            <div className="mobile-nav-list">
              <button
                className={`mobile-nav-link ${activeTab === 'marketplace' ? 'active' : ''}`}
                onClick={() => handleNavClick('marketplace')}
              >
                <Building size={20} />
                <span>DormFinder</span>
              </button>

              {currentUser && currentUser.role === 'admin' && (
                <button
                  className={`mobile-nav-link ${activeTab === 'management' ? 'active' : ''}`}
                  onClick={() => handleNavClick('management')}
                >
                  <ShieldCheck size={20} />
                  <span>Admin Dashboard</span>
                </button>
              )}

              {currentUser && (currentUser.role === 'student' || currentUser.role === 'landlord') && (
                <button
                  className={`mobile-nav-link ${activeTab === 'applications' ? 'active' : ''}`}
                  onClick={() => handleNavClick('applications')}
                >
                  {currentUser.role === 'landlord' ? <Building2 size={20} /> : <CheckCircle size={20} />}
                  <span>{currentUser.role === 'landlord' ? 'Landlord Dashboard' : 'My Dorm & Inquiries'}</span>
                </button>
              )}

              {currentUser && (
                <button
                  id="mobile-nav-chat-btn"
                  className="mobile-nav-link"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenChat && onOpenChat();
                  }}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <MessageSquare size={20} />
                    <span>Live Chat</span>
                  </div>
                  {unreadChatCount > 0 && (
                    <span
                      style={{
                        background: 'var(--danger-500, #ef4444)',
                        color: 'white',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        borderRadius: '999px',
                        padding: '0.15rem 0.5rem'
                      }}
                    >
                      {unreadChatCount} new
                    </span>
                  )}
                </button>
              )}

              {currentUser && (
                <button
                  id="mobile-nav-profile-btn"
                  className={`mobile-nav-link ${activeTab === 'profile' ? 'active' : ''}`}
                  onClick={() => handleNavClick('profile')}
                >
                  <User size={20} />
                  <span>My Profile & Support</span>
                </button>
              )}
            </div>

            {/* Mobile Drawer Footer (User Profile or Login) */}
            <div className="mobile-drawer-footer">
              {currentUser ? (
                <div className="mobile-user-card">
                  <div
                    className="mobile-user-header"
                    onClick={() => handleNavClick('profile')}
                    style={{ cursor: 'pointer' }}
                    title="Open Profile & Settings"
                  >
                    <img
                      src={currentUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                      alt={currentUser.name}
                      className="user-avatar-sm"
                      style={{ width: '42px', height: '42px' }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="user-name-label" style={{ fontSize: '0.95rem' }}>{currentUser.name}</div>
                      <span className={`user-role-pill ${currentUser.role === 'student' ? 'role-student' : currentUser.role === 'admin' ? 'role-admin' : 'role-landlord'}`}>
                        {currentUser.role === 'student' ? 'Student' : currentUser.role === 'admin' ? 'Admin' : 'Landlord'}
                      </span>
                    </div>
                  </div>

                  <div className="mobile-user-actions-btns">
                    {(currentUser.role === 'landlord' || currentUser.role === 'admin') && (
                      <button
                        className="btn btn-primary"
                        style={{ width: '100%', justifyContent: 'center' }}
                        onClick={() => {
                          setMobileMenuOpen(false);
                          onOpenCreateListing();
                        }}
                      >
                        <PlusCircle size={18} />
                        <span>Post New Listing</span>
                      </button>
                    )}

                    <button
                      className="btn btn-secondary"
                      style={{ width: '100%', justifyContent: 'center', color: 'var(--danger-600)' }}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onLogout();
                      }}
                    >
                      <LogOut size={18} />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  className="btn btn-primary"
                  id="drawer-login-btn"
                  style={{ width: '100%', padding: '0.85rem', justifyContent: 'center', fontSize: '1rem', minHeight: '46px' }}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth();
                  }}
                >
                  <LogIn size={20} />
                  <span>Log In / Register</span>
                </button>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
