import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { MarketplaceFeed } from './components/MarketplaceFeed';
import { AdminDashboard } from './components/AdminDashboard';
import { ApplicationsView } from './components/ApplicationsView';
import { ProfileView } from './components/ProfileView';
import { AuthModal } from './components/AuthModal';
import { CreateListingModal } from './components/CreateListingModal';
import { ListingDetailModal } from './components/ListingDetailModal';
import { ApplyModal } from './components/ApplyModal';
import { ReviewModal } from './components/ReviewModal';
import { LiveChatModal } from './components/LiveChatModal';
import { api } from './services/api';
import { getSocket, initSocketUser } from './services/socketService';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import './App.css';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => api.auth.getStoredUser());
  // Helper to sync tab with window.location.pathname
  const getTabFromPath = () => {
    const path = window.location.pathname.toLowerCase();
    if (path.startsWith('/profile')) return 'profile';
    if (path.startsWith('/application')) return 'applications';
    if (path.startsWith('/management') || path.startsWith('/admin')) return 'management';
    return 'marketplace';
  };

  const getPathForTab = (tab) => {
    if (tab === 'profile') return '/profile';
    if (tab === 'applications') return '/applications';
    if (tab === 'management') return '/management';
    return '/';
  };

  const [activeTab, setActiveTabState] = useState(getTabFromPath);
  const [searchQuery, setSearchQuery] = useState('');

  const setActiveTab = (tab) => {
    setActiveTabState(tab);
    const newPath = getPathForTab(tab);
    if (window.location.pathname !== newPath) {
      window.history.pushState(null, '', newPath);
    }
  };

  // Sync activeTab if user uses browser Back / Forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setActiveTabState(getTabFromPath());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Ensure current URL reflects the initial active tab on page mount
  useEffect(() => {
    const expectedPath = getPathForTab(activeTab);
    if (window.location.pathname !== expectedPath && (activeTab !== 'marketplace' || window.location.pathname === '')) {
      window.history.replaceState(null, '', expectedPath);
    }
  }, []);

  // Modals
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authInitialRole, setAuthInitialRole] = useState('student');

  // Listing Form Modal (Create or Edit)
  const [isListingModalOpen, setIsListingModalOpen] = useState(false);
  const [editingListing, setEditingListing] = useState(null);

  // Listing Detail Modal
  const [selectedListing, setSelectedListing] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Rental Application Modal
  const [applyingListing, setApplyingListing] = useState(null);
  const [isApplyOpen, setIsApplyOpen] = useState(false);

  // Review Modal (For Accepted Students)
  const [reviewingApplication, setReviewingApplication] = useState(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);

  // Live Chat Modal & Real-Time Socket State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatRecipient, setChatRecipient] = useState(null);
  const [unreadChatCount, setUnreadChatCount] = useState(0);

  // Toast Notification
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Real-time Socket.io and Unread Chat Notifications
  useEffect(() => {
    if (!currentUser?.id) {
      setUnreadChatCount(0);
      return;
    }

    // Join user's personal socket room for real-time notifications
    initSocketUser(currentUser.id);

    // Fetch initial unread count
    api.chat.getUnreadCount({ userId: currentUser.id })
      .then((res) => {
        if (res && typeof res.unreadCount === 'number') {
          setUnreadChatCount(res.unreadCount);
        }
      })
      .catch((err) => console.error('Error fetching unread chat count:', err));

    const socket = getSocket();
    const handleMessageNotification = (data) => {
      // Real-time toast notification
      showToast(`💬 New message from ${data.senderName}: "${data.message?.length > 40 ? data.message.slice(0, 37) + '...' : data.message}"`, 'info');
      // Increment unread count badge
      setUnreadChatCount((prev) => prev + 1);
    };

    socket.on('message_notification', handleMessageNotification);

    return () => {
      socket.off('message_notification', handleMessageNotification);
    };
  }, [currentUser?.id]);

  // Sync / verify current user on load
  useEffect(() => {
    const token = localStorage.getItem('dormmatch_token');
    if (token) {
      api.auth.getMe()
        .then((res) => {
          if (res.user) {
            setCurrentUser(res.user);
            localStorage.setItem('dormmatch_user', JSON.stringify(res.user));
          }
        })
        .catch(() => {
          api.auth.logout();
          setCurrentUser(null);
        });
    }
  }, []);

  const handleLogout = () => {
    api.auth.logout();
    setCurrentUser(null);
    setUnreadChatCount(0);
    setIsChatOpen(false);
    if (activeTab === 'management' || activeTab === 'profile' || activeTab === 'applications') {
      setActiveTab('marketplace');
    }
    showToast('Successfully logged out.', 'info');
  };

  const handleUpdateUser = (updatedUser) => {
    setCurrentUser(updatedUser);
    localStorage.setItem('dormmatch_user', JSON.stringify(updatedUser));
  };

  const handleAuthSuccess = (user, message) => {
    setCurrentUser(user);
    showToast(message || `Welcome, ${user.name}!`, 'success');
  };

  const handleOpenDetail = (listing) => {
    setSelectedListing(listing);
    setIsDetailOpen(true);
  };

  const handleOpenApply = (listing) => {
    setApplyingListing(listing);
    setIsApplyOpen(true);
  };

  const handleOpenCreateListing = () => {
    setEditingListing(null);
    setIsListingModalOpen(true);
  };

  const handleOpenEditListing = (listing) => {
    setEditingListing(listing);
    setIsListingModalOpen(true);
  };

  const handleOpenReview = (application) => {
    setReviewingApplication(application);
    setIsReviewOpen(true);
  };

  const handleOpenChat = (recipient = null) => {
    if (!currentUser) {
      setAuthInitialRole('student');
      setIsAuthOpen(true);
      showToast('Please log in or register to chat with landlords.', 'info');
      return;
    }
    setChatRecipient(recipient);
    setIsChatOpen(true);
  };

  return (
    <div className="app-root">
      {/* Navigation Bar */}
      <Navbar
        currentUser={currentUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAuth={() => {
          setAuthInitialRole('student');
          setIsAuthOpen(true);
        }}
        onLogout={handleLogout}
        onOpenCreateListing={handleOpenCreateListing}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenChat={() => handleOpenChat(null)}
        unreadChatCount={unreadChatCount}
      />

      {/* Main Content Area */}
      {activeTab === 'marketplace' && (
        <MarketplaceFeed
          currentUser={currentUser}
          searchQuery={searchQuery}
          onOpenCreateListing={handleOpenCreateListing}
          onEditListing={handleOpenEditListing}
          onSelectListing={handleOpenDetail}
          onApplyToListing={handleOpenApply}
          onShowToast={showToast}
        />
      )}

      {/* Admin Dashboard (Only accessible to Admins) */}
      {activeTab === 'management' && currentUser?.role === 'admin' && (
        <AdminDashboard
          onShowToast={showToast}
          onEditListing={handleOpenEditListing}
        />
      )}

      {/* Applications & Inquiries View (Students and Landlords) */}
      {activeTab === 'applications' && (
        <ApplicationsView
          currentUser={currentUser}
          onOpenReview={handleOpenReview}
          onShowToast={showToast}
          onOpenChat={handleOpenChat}
          unreadChatCount={unreadChatCount}
        />
      )}

      {/* Profile & Support View */}
      {activeTab === 'profile' && (
        <ProfileView
          currentUser={currentUser}
          onUpdateUser={handleUpdateUser}
          onShowToast={showToast}
        />
      )}

      {/* Auth Modal (Login / Register for Students & Landlords) */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        initialRole={authInitialRole}
      />

      {/* Create / Edit Listing Modal */}
      <CreateListingModal
        isOpen={isListingModalOpen}
        onClose={() => {
          setIsListingModalOpen(false);
          setEditingListing(null);
        }}
        currentUser={currentUser}
        initialListing={editingListing}
        onListingCreated={(savedListing) => {
          setSelectedListing(savedListing);
        }}
        onShowToast={showToast}
      />

      {/* Listing Detail Modal */}
      <ListingDetailModal
        isOpen={isDetailOpen}
        listing={selectedListing}
        onClose={() => setIsDetailOpen(false)}
        onApply={(listing) => handleOpenApply(listing)}
        currentUser={currentUser}
        onOpenChat={handleOpenChat}
      />

      {/* Rental Application Modal */}
      <ApplyModal
        isOpen={isApplyOpen}
        listing={applyingListing}
        onClose={() => setIsApplyOpen(false)}
        currentUser={currentUser}
        onOpenAuth={(role) => {
          setAuthInitialRole(role || 'student');
          setIsAuthOpen(true);
        }}
        onApplicationSuccess={() => {
          setActiveTab('applications');
        }}
        onShowToast={showToast}
      />

      {/* Verified Tenant Review Modal */}
      <ReviewModal
        isOpen={isReviewOpen}
        onClose={() => {
          setIsReviewOpen(false);
          setReviewingApplication(null);
        }}
        application={reviewingApplication}
        onReviewSubmitted={() => {
          showToast('Review saved! Thank you for rating your accommodation.', 'success');
        }}
        onShowToast={showToast}
      />

      {/* Real-time Socket.io Live Chat Modal */}
      <LiveChatModal
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        currentUser={currentUser}
        initialRecipient={chatRecipient}
        onShowToast={showToast}
        onUnreadCountChange={setUnreadChatCount}
      />

      {/* Global Toast Notification */}
      {toast && (
        <div className="toast-notice" id="toast-notice">
          {toast.type === 'error' ? (
            <AlertCircle size={20} color="#f87171" />
          ) : (
            <CheckCircle2 size={20} color="#4ade80" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Brand Footer with Logo */}
      <footer style={{
        marginTop: '3rem',
        background: 'white',
        borderTop: '1px solid var(--border-color)',
        padding: '2rem 1.5rem',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem' }}>
          <img
            src="/logo.png"
            alt="DormMatch – find your fit"
            style={{ height: '48px', width: 'auto', objectFit: 'contain' }}
          />
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>
            Austria's Premier Student Housing & DormFinder • Find your fit in Vienna, Graz, Linz, Salzburg & Innsbruck
          </p>
          <div style={{ display: 'flex', gap: '1rem', fontSize: '0.78rem', color: 'var(--secondary-600)', flexWrap: 'wrap', justifyContent: 'center' }}>
            <span>Verified Student Residences</span>
            <span>•</span>
            <span>Commercial Real Estate Operators</span>
            <span>•</span>
            <span>Academic Housing Network</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
