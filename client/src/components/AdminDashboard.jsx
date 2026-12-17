import React, { useState, useEffect } from 'react';
import {
  Users,
  GraduationCap,
  Building2,
  ShieldCheck,
  ShieldAlert,
  Search,
  UserPlus,
  Trash2,
  Edit,
  RotateCcw,
  CheckCircle,
  FileText,
  MapPin,
  Euro,
  Eye,
  SlidersHorizontal,
  Briefcase,
  AlertTriangle,
  X,
  Shield,
  LifeBuoy,
  MessageSquare,
  Send,
  CornerDownRight,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { api } from '../services/api';

export function AdminDashboard({ onShowToast, onEditListing }) {
  const [activeAdminTab, setActiveAdminTab] = useState('users'); // 'users' | 'listings' | 'tickets'

  // Users State
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ total: 0, students: 0, landlords: 0, admins: 0, verified: 0 });
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [usersLoading, setUsersLoading] = useState(true);

  // Listings State
  const [listings, setListings] = useState([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [listingSearchTerm, setListingSearchTerm] = useState('');
  const [selectedCityFilter, setSelectedCityFilter] = useState('All');

  // Support Tickets State
  const [tickets, setTickets] = useState([]);
  const [ticketStats, setTicketStats] = useState({ total: 0, open: 0, in_progress: 0, resolved: 0 });
  const [ticketsLoading, setTicketsLoading] = useState(true);
  const [ticketFilter, setTicketFilter] = useState('all'); // 'all' | 'open' | 'in_progress' | 'resolved'
  const [ticketSearchTerm, setTicketSearchTerm] = useState('');
  const [replyingTicketId, setReplyingTicketId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replyStatus, setReplyStatus] = useState('resolved');
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  // Create User Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newUserData, setNewUserData] = useState({
    name: '',
    username: '',
    email: '',
    password: 'password123',
    role: 'student',
    university: '',
    company: '',
    businessRegNumber: '',
    taxId: '',
    businessAddress: '',
    phone: '',
    verified: true
  });

  // Edit User State
  const [editingUser, setEditingUser] = useState(null);

  // View Landlord Commercial Details Modal
  const [viewingCommercialUser, setViewingCommercialUser] = useState(null);

  // Fetch Users
  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const res = await api.users.getAll({
        role: userRoleFilter,
        search: userSearchTerm
      });
      setUsers(res.users || []);
      if (res.stats) {
        setStats(res.stats);
      }
    } catch (err) {
      onShowToast(`Error loading users: ${err.message}`, 'error');
    } finally {
      setUsersLoading(false);
    }
  };

  // Fetch Listings
  const fetchListings = async () => {
    setListingsLoading(true);
    try {
      const res = await api.listings.getAll({
        search: listingSearchTerm,
        city: selectedCityFilter === 'All' ? '' : (selectedCityFilter === 'Vienna' ? 'Wien' : selectedCityFilter)
      });
      setListings(res.listings || []);
    } catch (err) {
      onShowToast(`Error loading listings: ${err.message}`, 'error');
    } finally {
      setListingsLoading(false);
    }
  };

  // Fetch Support Tickets
  const fetchTickets = async () => {
    setTicketsLoading(true);
    try {
      const res = await api.support.getAll({
        status: ticketFilter === 'all' ? undefined : ticketFilter,
        search: ticketSearchTerm
      });
      setTickets(res.tickets || []);
      if (res.stats) {
        setTicketStats(res.stats);
      }
    } catch (err) {
      onShowToast(`Error loading support tickets: ${err.message}`, 'error');
    } finally {
      setTicketsLoading(false);
    }
  };

  // Fetch global metrics on initial mount so tab counters are not 0
  useEffect(() => {
    fetchListings();
    fetchTickets();
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [userRoleFilter, userSearchTerm]);

  useEffect(() => {
    if (activeAdminTab === 'listings') {
      fetchListings();
    }
  }, [activeAdminTab, listingSearchTerm, selectedCityFilter]);

  useEffect(() => {
    if (activeAdminTab === 'tickets') {
      fetchTickets();
    }
  }, [activeAdminTab, ticketFilter, ticketSearchTerm]);

  // Handle Admin sending response to a ticket
  const handleSendReply = async (ticketId) => {
    if (!replyText.trim()) {
      onShowToast('Please write a reply message to the user.', 'error');
      return;
    }
    setIsSubmittingReply(true);
    try {
      const res = await api.support.replyTicket(ticketId, {
        adminReply: replyText,
        status: replyStatus
      });
      onShowToast(res.message || 'Support response sent successfully!', 'success');
      setReplyingTicketId(null);
      setReplyText('');
      fetchTickets();
    } catch (err) {
      onShowToast(`Error sending reply: ${err.message}`, 'error');
    } finally {
      setIsSubmittingReply(false);
    }
  };

  // Quick ticket status toggle
  const handleUpdateTicketStatus = async (ticketId, status) => {
    try {
      await api.support.updateStatus(ticketId, status);
      onShowToast(`Ticket status updated to "${status}".`, 'info');
      fetchTickets();
    } catch (err) {
      onShowToast(`Error updating status: ${err.message}`, 'error');
    }
  };

  // Toggle user verification
  const handleToggleVerified = async (user) => {
    try {
      await api.users.update(user.id, { verified: !user.verified });
      onShowToast(`Verification status updated for ${user.name}.`, 'success');
      fetchUsers();
    } catch (err) {
      onShowToast(err.message, 'error');
    }
  };

  // Delete user
  const handleDeleteUser = async (user) => {
    if (!window.confirm(`Are you sure you want to delete user "${user.name}"?`)) {
      return;
    }
    try {
      await api.users.delete(user.id);
      onShowToast(`User ${user.name} removed.`, 'success');
      fetchUsers();
    } catch (err) {
      onShowToast(err.message, 'error');
    }
  };

  // Toggle Listing Verification
  const handleToggleListingVerified = async (listing) => {
    try {
      await api.listings.update(listing.id, { verified: !listing.verified });
      onShowToast(`Listing "${listing.title}" verification updated.`, 'success');
      fetchListings();
    } catch (err) {
      onShowToast(err.message, 'error');
    }
  };

  // Toggle Listing Availability
  const handleToggleListingAvailability = async (listing) => {
    try {
      await api.listings.update(listing.id, { isAvailable: !listing.isAvailable });
      onShowToast(`Availability toggled for "${listing.title}".`, 'success');
      fetchListings();
    } catch (err) {
      onShowToast(err.message, 'error');
    }
  };

  // Delete Listing
  const handleDeleteListing = async (listing) => {
    if (!window.confirm(`Are you sure you want to permanently delete listing "${listing.title}"?`)) {
      return;
    }
    try {
      await api.listings.delete(listing.id);
      onShowToast(`Listing removed from portal.`, 'success');
      fetchListings();
    } catch (err) {
      onShowToast(err.message, 'error');
    }
  };

  // Reset database to default accounts
  const handleResetData = async () => {
    if (!window.confirm('Reset database to default accounts & listings?')) return;
    try {
      await api.users.reset();
      onShowToast('Database reset to defaults.', 'success');
      fetchUsers();
      if (activeAdminTab === 'listings') fetchListings();
    } catch (err) {
      onShowToast(err.message, 'error');
    }
  };

  // Create new user form submission
  const handleCreateUserSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.users.create(newUserData);
      onShowToast(`User ${newUserData.name} created!`, 'success');
      setIsCreateOpen(false);
      setNewUserData({
        name: '',
        username: '',
        email: '',
        password: 'password123',
        role: 'student',
        university: '',
        company: '',
        businessRegNumber: '',
        taxId: '',
        businessAddress: '',
        phone: '',
        verified: true
      });
      fetchUsers();
    } catch (err) {
      onShowToast(`Error creating user: ${err.message}`, 'error');
    }
  };

  // Update existing user submission
  const handleUpdateUserSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.users.update(editingUser.id, editingUser);
      onShowToast(`User ${editingUser.name} updated!`, 'success');
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      onShowToast(`Error updating user: ${err.message}`, 'error');
    }
  };

  return (
    <div className="management-container">
      {/* Top Header */}
      <div className="management-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <img
            src="/logo.png"
            alt="DormMatch"
            style={{ height: '44px', width: 'auto', objectFit: 'contain' }}
          />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <ShieldCheck size={26} color="var(--primary-600)" />
              <h2 style={{ margin: 0 }}>Admin Management Dashboard</h2>
            </div>
            <p style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Oversee all portal accounts, commercial landlord credentials, and housing listings.
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            id="btn-admin-reset-data"
            className="btn btn-secondary btn-sm"
            onClick={handleResetData}
            title="Reset database to default seed state"
          >
            <RotateCcw size={15} />
            <span>Reset Demo Data</span>
          </button>
          <button
            id="btn-admin-create-user"
            className="btn btn-primary btn-sm"
            onClick={() => setIsCreateOpen(true)}
          >
            <UserPlus size={16} />
            <span>Add New User</span>
          </button>
        </div>
      </div>

      {/* Admin Tab Switcher */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '2px solid var(--border-color)', paddingBottom: '0.5rem' }}>
        <button
          className={`btn ${activeAdminTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveAdminTab('users')}
        >
          <Users size={16} />
          <span>User Management ({stats.total})</span>
        </button>
        <button
          className={`btn ${activeAdminTab === 'listings' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveAdminTab('listings')}
        >
          <Building2 size={16} />
          <span>All Portal Listings Oversight ({listings.length})</span>
        </button>
        <button
          className={`btn ${activeAdminTab === 'tickets' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveAdminTab('tickets')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
        >
          <LifeBuoy size={16} />
          <span>Support Tickets & Helpdesk ({ticketStats.total})</span>
          {ticketStats.open > 0 && (
            <span
              style={{
                background: '#f59e0b',
                color: 'white',
                borderRadius: '12px',
                padding: '0.1rem 0.5rem',
                fontSize: '0.72rem',
                fontWeight: 800
              }}
            >
              {ticketStats.open} open
            </span>
          )}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--primary-100)', color: 'var(--primary-700)' }}>
            <Users size={24} />
          </div>
          <div>
            <div className="stat-val">{stats.total}</div>
            <div className="stat-label">Total Users</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e3ecf5', color: '#4b6f9e' }}>
            <GraduationCap size={24} />
          </div>
          <div>
            <div className="stat-val">{stats.students}</div>
            <div className="stat-label">Students</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e2ede5', color: '#374d3f' }}>
            <Building2 size={24} />
          </div>
          <div>
            <div className="stat-val">{stats.landlords}</div>
            <div className="stat-label">Landlords</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--color-sage)', color: '#ffffff' }}>
            <ShieldCheck size={24} />
          </div>
          <div>
            <div className="stat-val">{stats.admins || 3}</div>
            <div className="stat-label">Admins</div>
          </div>
        </div>
      </div>

      {/* SECTION 1: USERS TAB */}
      {activeAdminTab === 'users' && (
        <div className="table-card">
          {/* Table Toolbar */}
          <div className="table-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, maxWidth: '400px' }}>
              <Search size={18} style={{ color: 'var(--text-muted)' }} />
              <input
                id="user-search-input"
                type="text"
                className="form-input"
                style={{ padding: '0.45rem 0.75rem', fontSize: '0.85rem' }}
                placeholder="Search by name, username, email, company..."
                value={userSearchTerm}
                onChange={(e) => setUserSearchTerm(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                id="filter-all-users"
                className={`btn btn-sm ${userRoleFilter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setUserRoleFilter('all')}
              >
                All ({stats.total})
              </button>
              <button
                id="filter-student-users"
                className={`btn btn-sm ${userRoleFilter === 'student' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                onClick={() => setUserRoleFilter('student')}
              >
                <GraduationCap size={14} />
                <span>Students ({stats.students})</span>
              </button>
              <button
                id="filter-landlord-users"
                className={`btn btn-sm ${userRoleFilter === 'landlord' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                onClick={() => setUserRoleFilter('landlord')}
              >
                <Building2 size={14} />
                <span>Landlords ({stats.landlords})</span>
              </button>
              <button
                id="filter-admin-users"
                className={`btn btn-sm ${userRoleFilter === 'admin' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                onClick={() => setUserRoleFilter('admin')}
              >
                <ShieldCheck size={14} />
                <span>Admins ({stats.admins || 3})</span>
              </button>
            </div>
          </div>

          {/* Users Table */}
          <div style={{ overflowX: 'auto' }}>
            <table className="custom-table" id="users-table">
              <thead>
                <tr>
                  <th>User & Username</th>
                  <th>Role</th>
                  <th>Email & Phone</th>
                  <th>Affiliation / Commercial Info</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {usersLoading ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
                      Loading users...
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No users found.
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user.id} id={`user-row-${user.id}`}>
                      <td>
                        <div className="user-cell">
                          <img
                            src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.name)}`}
                            alt={user.name}
                            className="user-cell-avatar"
                          />
                          <div>
                            <strong style={{ display: 'block', color: 'var(--secondary-900)' }}>{user.name}</strong>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              @{user.username || user.email?.split('@')[0]}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`user-role-pill ${user.role === 'student' ? 'role-student' : user.role === 'admin' ? 'role-admin' : 'role-landlord'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                          {user.role === 'student' && <GraduationCap size={12} />}
                          {user.role === 'admin' && <Shield size={12} />}
                          {user.role === 'landlord' && <Building2 size={12} />}
                          <span>{user.role === 'student' ? 'Student' : user.role === 'admin' ? 'Admin' : 'Landlord'}</span>
                        </span>
                      </td>
                      <td>
                        <div>
                          <div>{user.email}</div>
                          {user.phone && (
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{user.phone}</div>
                          )}
                        </div>
                      </td>
                      <td>
                        {user.role === 'landlord' ? (
                          <div>
                            <div style={{ fontWeight: '600', fontSize: '0.85rem' }}>{user.company || 'Private Housing'}</div>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              style={{ padding: '0.15rem 0.4rem', fontSize: '0.72rem', marginTop: '0.2rem' }}
                              onClick={() => setViewingCommercialUser(user)}
                            >
                              <Briefcase size={12} style={{ marginRight: '0.2rem' }} />
                              Commercial Info
                            </button>
                          </div>
                        ) : user.role === 'student' ? (
                          <span style={{ fontSize: '0.85rem' }}>{user.university || 'University of Vienna'}</span>
                        ) : (
                          <span style={{ fontSize: '0.85rem', color: 'var(--color-sage)', fontWeight: '600' }}>Portal Administrator</span>
                        )}
                      </td>
                      <td>
                        <button
                          className={`badge ${user.verified ? 'badge-verified' : 'badge-unavailable'}`}
                          style={{ cursor: 'pointer', border: 'none' }}
                          onClick={() => handleToggleVerified(user)}
                          title="Click to toggle verification status"
                        >
                          {user.verified ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
                          <span>{user.verified ? 'Verified' : 'Pending'}</span>
                        </button>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '0.35rem 0.6rem' }}
                            title="Edit"
                            onClick={() => setEditingUser(user)}
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            className="btn btn-danger-outline btn-sm"
                            style={{ padding: '0.35rem 0.6rem' }}
                            title="Delete"
                            onClick={() => handleDeleteUser(user)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION 2: LISTINGS OVERSIGHT TAB */}
      {activeAdminTab === 'listings' && (
        <div className="table-card">
          <div className="table-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, maxWidth: '400px' }}>
              <Search size={18} style={{ color: 'var(--text-muted)' }} />
              <input
                id="listing-admin-search"
                type="text"
                className="form-input"
                style={{ padding: '0.45rem 0.75rem', fontSize: '0.85rem' }}
                placeholder="Search listings by title, city, or landlord..."
                value={listingSearchTerm}
                onChange={(e) => setListingSearchTerm(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <select
                className="form-select"
                style={{ width: 'auto', padding: '0.45rem 0.75rem', fontSize: '0.85rem' }}
                value={selectedCityFilter}
                onChange={(e) => setSelectedCityFilter(e.target.value)}
              >
                <option value="All">All Cities</option>
                <option value="Vienna">Vienna / Wien</option>
                <option value="Graz">Graz</option>
                <option value="Salzburg">Salzburg</option>
                <option value="Linz">Linz</option>
                <option value="Innsbruck">Innsbruck</option>
              </select>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Listing</th>
                  <th>City & District</th>
                  <th>Price & Specs</th>
                  <th>Landlord / Host</th>
                  <th>Verification</th>
                  <th>Availability</th>
                  <th style={{ textAlign: 'right' }}>Admin Actions</th>
                </tr>
              </thead>
              <tbody>
                {listingsLoading ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                      Loading portal listings...
                    </td>
                  </tr>
                ) : listings.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No listings match your search.
                    </td>
                  </tr>
                ) : (
                  listings.map((item) => (
                    <tr key={item.id} id={`admin-listing-row-${item.id}`}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <img
                            src={item.images?.[0] || 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=120&q=80'}
                            alt={item.title}
                            style={{ width: '45px', height: '45px', borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
                          />
                          <div>
                            <strong style={{ display: 'block', fontSize: '0.88rem' }}>{item.title}</strong>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{item.roomType}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div>
                          <div>{item.city}</div>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.district}</span>
                        </div>
                      </td>
                      <td>
                        <div>
                          <strong style={{ color: 'var(--primary-800)' }}>€{item.priceMonthly}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.sizeSqm} m²</div>
                        </div>
                      </td>
                      <td>
                        <div>
                          <div style={{ fontWeight: '600', fontSize: '0.85rem' }}>{item.landlordName}</div>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>ID: {item.landlordId}</span>
                        </div>
                      </td>
                      <td>
                        <button
                          className={`badge ${item.verified ? 'badge-verified' : 'badge-unavailable'}`}
                          style={{ cursor: 'pointer', border: 'none' }}
                          onClick={() => handleToggleListingVerified(item)}
                          title="Click to toggle listing verified badge"
                        >
                          {item.verified ? <ShieldCheck size={13} /> : <ShieldAlert size={13} />}
                          <span>{item.verified ? 'Verified' : 'Unverified'}</span>
                        </button>
                      </td>
                      <td>
                        <button
                          className={`badge ${item.isAvailable ? 'badge-verified' : 'badge-unavailable'}`}
                          style={{ cursor: 'pointer', border: 'none' }}
                          onClick={() => handleToggleListingAvailability(item)}
                          title="Click to toggle active availability"
                        >
                          <span>{item.isAvailable ? 'Available' : 'Rented'}</span>
                        </button>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '0.35rem 0.6rem' }}
                            title="Edit Listing as Admin"
                            onClick={() => onEditListing(item)}
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            className="btn btn-danger-outline btn-sm"
                            style={{ padding: '0.35rem 0.6rem' }}
                            title="Remove Listing from Portal"
                            onClick={() => handleDeleteListing(item)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION 3: SUPPORT TICKETS & HELPDESK MANAGEMENT TAB */}
      {activeAdminTab === 'tickets' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Quick Metrics Bar */}
          <div className="admin-stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
            <div className="stat-card">
              <div className="stat-card-header">
                <span>Total Tickets</span>
                <LifeBuoy size={20} className="stat-card-icon" />
              </div>
              <div className="stat-card-value">{ticketStats.total}</div>
              <div className="stat-card-footer">All received platform inquiries</div>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <span>Open / Waiting</span>
                <Clock size={20} className="stat-card-icon" style={{ color: '#f59e0b' }} />
              </div>
              <div className="stat-card-value" style={{ color: '#d97706' }}>
                {ticketStats.open}
              </div>
              <div className="stat-card-footer">Requires initial support response</div>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <span>In Progress</span>
                <RotateCcw size={20} className="stat-card-icon" style={{ color: '#3b82f6' }} />
              </div>
              <div className="stat-card-value" style={{ color: '#2563eb' }}>
                {ticketStats.in_progress}
              </div>
              <div className="stat-card-footer">Being processed or waiting on user</div>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <span>Resolved</span>
                <CheckCircle2 size={20} className="stat-card-icon" style={{ color: '#10b981' }} />
              </div>
              <div className="stat-card-value" style={{ color: '#059669' }}>
                {ticketStats.resolved}
              </div>
              <div className="stat-card-footer">Successfully completed inquiries</div>
            </div>
          </div>

          {/* Ticket Search and Filter Bar */}
          <div className="table-card">
            <div className="table-toolbar" style={{ flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: '280px', maxWidth: '450px' }}>
                <Search size={16} color="var(--text-muted)" />
                <input
                  type="text"
                  placeholder="Search by ticket #, subject, user or email..."
                  className="form-input"
                  value={ticketSearchTerm}
                  onChange={(e) => setTicketSearchTerm(e.target.value)}
                  style={{ padding: '0.45rem 0.75rem', fontSize: '0.9rem' }}
                />
              </div>

              {/* Status Filter Buttons */}
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn btn-sm ${ticketFilter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setTicketFilter('all')}
                >
                  All ({ticketStats.total})
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${ticketFilter === 'open' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setTicketFilter('open')}
                >
                  Open ({ticketStats.open})
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${ticketFilter === 'in_progress' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setTicketFilter('in_progress')}
                >
                  In Progress ({ticketStats.in_progress})
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${ticketFilter === 'resolved' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setTicketFilter('resolved')}
                >
                  Resolved ({ticketStats.resolved})
                </button>
              </div>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={fetchTickets}
                title="Refresh ticket queue"
              >
                <RotateCcw size={14} />
                <span>Refresh</span>
              </button>
            </div>

            {/* Tickets List */}
            <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {ticketsLoading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                  Loading support tickets...
                </div>
              ) : tickets.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3.5rem 1rem', color: 'var(--text-muted)' }}>
                  <LifeBuoy size={42} style={{ opacity: 0.35, marginBottom: '0.75rem' }} />
                  <p style={{ fontWeight: 600, margin: '0 0 0.25rem' }}>No support tickets found</p>
                  <p style={{ fontSize: '0.85rem', margin: 0 }}>
                    {ticketFilter !== 'all' ? `No tickets matching filter "${ticketFilter}".` : 'No support inquiries have been submitted yet.'}
                  </p>
                </div>
              ) : (
                tickets.map((ticket) => {
                  const isReplying = replyingTicketId === ticket.id;
                  const isResolved = ticket.status === 'resolved';
                  const isInProgress = ticket.status === 'in_progress';
                  const isOpen = ticket.status === 'open';

                  return (
                    <div
                      key={ticket.id}
                      style={{
                        background: '#ffffff',
                        border: isReplying
                          ? '2px solid var(--primary-500, #3b82f6)'
                          : '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-lg)',
                        padding: '1.25rem 1.5rem',
                        boxShadow: 'var(--shadow-sm)',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      {/* Ticket Header */}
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
                              fontSize: '0.92rem',
                              color: 'var(--primary-700)',
                              background: 'var(--primary-50, #eff6ff)',
                              padding: '0.2rem 0.55rem',
                              borderRadius: 'var(--radius-sm)',
                              border: '1px solid var(--primary-200, #bfdbfe)'
                            }}
                          >
                            #{ticket.ticketNumber || ticket.id}
                          </span>

                          {/* Status Badge */}
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              padding: '0.2rem 0.6rem',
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
                            {isResolved ? 'Resolved' : isInProgress ? 'In Progress' : 'Open'}
                          </span>

                          {/* Category Badge */}
                          <span
                            style={{
                              fontSize: '0.78rem',
                              padding: '0.2rem 0.5rem',
                              borderRadius: 'var(--radius-sm)',
                              background: '#f1f5f9',
                              color: '#475569',
                              fontWeight: 600
                            }}
                          >
                            {ticket.category || 'General Support'}
                          </span>

                          {/* Priority Badge */}
                          {ticket.priority && (
                            <span
                              style={{
                                fontSize: '0.75rem',
                                padding: '0.15rem 0.5rem',
                                borderRadius: 'var(--radius-sm)',
                                fontWeight: 700,
                                background:
                                  ticket.priority.toLowerCase() === 'urgent'
                                    ? '#fee2e2'
                                    : ticket.priority.toLowerCase() === 'high'
                                    ? '#ffedd5'
                                    : '#f8fafc',
                                color:
                                  ticket.priority.toLowerCase() === 'urgent'
                                    ? '#991b1b'
                                    : ticket.priority.toLowerCase() === 'high'
                                    ? '#9a3412'
                                    : '#64748b'
                              }}
                            >
                              {ticket.priority.toUpperCase()}
                            </span>
                          )}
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

                      {/* Ticket Sender Details */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.85rem',
                          flexWrap: 'wrap',
                          fontSize: '0.86rem',
                          color: '#475569',
                          marginBottom: '0.85rem',
                          paddingBottom: '0.75rem',
                          borderBottom: '1px solid #f1f5f9'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <Users size={14} color="var(--primary-600)" />
                          <strong>{ticket.userName || 'Unknown User'}</strong>
                        </div>
                        <div>•</div>
                        <div style={{ color: '#64748b' }}>{ticket.userEmail}</div>
                        <div>•</div>
                        <span
                          style={{
                            fontSize: '0.75rem',
                            padding: '0.1rem 0.45rem',
                            borderRadius: '4px',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            background:
                              ticket.userRole === 'landlord'
                                ? '#e0e7ff'
                                : ticket.userRole === 'admin'
                                ? '#fce7f3'
                                : '#e2e8f0',
                            color:
                              ticket.userRole === 'landlord'
                                ? '#3730a3'
                                : ticket.userRole === 'admin'
                                ? '#9d174d'
                                : '#334155'
                          }}
                        >
                          {ticket.userRole || 'student'}
                        </span>
                      </div>

                      {/* Subject and Inquirer's Message */}
                      <div style={{ marginBottom: '1rem' }}>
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
                        <div
                          style={{
                            background: '#f8fafc',
                            borderLeft: '3px solid var(--primary-500, #3b82f6)',
                            padding: '0.75rem 1rem',
                            borderRadius: '0 var(--radius-md) var(--radius-md) 0',
                            fontSize: '0.9rem',
                            color: '#334155',
                            lineHeight: 1.5,
                            whiteSpace: 'pre-wrap'
                          }}
                        >
                          {ticket.message}
                        </div>
                      </div>

                      {/* Official Admin Response (if already replied) */}
                      {ticket.adminReply && !isReplying && (
                        <div
                          style={{
                            background: '#f0fdf4',
                            border: '1px solid #bbf7d0',
                            borderRadius: 'var(--radius-md)',
                            padding: '0.9rem 1.1rem',
                            marginBottom: '1rem'
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              marginBottom: '0.4rem',
                              flexWrap: 'wrap',
                              gap: '0.5rem'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#166534', fontWeight: 700, fontSize: '0.85rem' }}>
                              <CheckCircle2 size={16} />
                              <span>Official Support Response by {ticket.repliedBy || 'DormMatch Support'}</span>
                            </div>
                            <span style={{ fontSize: '0.76rem', color: '#15803d' }}>
                              {ticket.repliedAt ? new Date(ticket.repliedAt).toLocaleString() : ''}
                            </span>
                          </div>
                          <div
                            style={{
                              fontSize: '0.88rem',
                              color: '#14532d',
                              lineHeight: 1.5,
                              whiteSpace: 'pre-wrap'
                            }}
                          >
                            {ticket.adminReply}
                          </div>
                        </div>
                      )}

                      {/* Reply Composer Form */}
                      {isReplying ? (
                        <div
                          style={{
                            background: '#f8fafc',
                            border: '1px solid #cbd5e1',
                            borderRadius: 'var(--radius-md)',
                            padding: '1.25rem',
                            marginTop: '1rem'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.6rem', color: 'var(--primary-700)', fontWeight: 700, fontSize: '0.92rem' }}>
                            <CornerDownRight size={17} />
                            <span>Respond to {ticket.userName}:</span>
                          </div>

                          <textarea
                            className="form-input"
                            rows={4}
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Type your official support response or solution here. This will be visible to the user in their profile helpdesk..."
                            style={{
                              width: '100%',
                              marginBottom: '0.85rem',
                              fontSize: '0.9rem',
                              resize: 'vertical'
                            }}
                          />

                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              flexWrap: 'wrap',
                              gap: '0.75rem'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                              <label style={{ fontSize: '0.84rem', fontWeight: 700, color: '#475569' }}>
                                Set Ticket Status:
                              </label>
                              <select
                                className="form-input"
                                value={replyStatus}
                                onChange={(e) => setReplyStatus(e.target.value)}
                                style={{ padding: '0.35rem 0.6rem', fontSize: '0.85rem', width: 'auto' }}
                              >
                                <option value="resolved">Resolved (Recommended)</option>
                                <option value="in_progress">In Progress</option>
                                <option value="open">Keep Open</option>
                              </select>
                            </div>

                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => {
                                  setReplyingTicketId(null);
                                  setReplyText('');
                                }}
                                disabled={isSubmittingReply}
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => handleSendReply(ticket.id)}
                                disabled={isSubmittingReply}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}
                              >
                                <Send size={14} />
                                <span>{isSubmittingReply ? 'Sending...' : 'Send Reply & Update'}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        /* Ticket Action Buttons */
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: '0.75rem',
                            paddingTop: '0.75rem',
                            borderTop: '1px solid #f1f5f9'
                          }}
                        >
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => {
                                setReplyingTicketId(ticket.id);
                                setReplyText(ticket.adminReply || '');
                                setReplyStatus(ticket.status === 'open' ? 'resolved' : ticket.status);
                              }}
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}
                            >
                              <MessageSquare size={14} />
                              <span>{ticket.adminReply ? 'Edit Support Reply' : 'Reply to Ticket'}</span>
                            </button>
                          </div>

                          {/* Quick status change buttons */}
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            {!isResolved && (
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => handleUpdateTicketStatus(ticket.id, 'resolved')}
                                title="Mark as resolved"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#166534' }}
                              >
                                <CheckCircle2 size={14} />
                                <span>Mark Resolved</span>
                              </button>
                            )}
                            {isOpen && (
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => handleUpdateTicketStatus(ticket.id, 'in_progress')}
                                title="Mark as in progress"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#1e40af' }}
                              >
                                <RotateCcw size={14} />
                                <span>Set In Progress</span>
                              </button>
                            )}
                            {isResolved && (
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => handleUpdateTicketStatus(ticket.id, 'open')}
                                title="Reopen ticket"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                              >
                                <Clock size={14} />
                                <span>Reopen</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Commercial Details Modal for Landlords */}
      {viewingCommercialUser && (
        <div className="modal-overlay" onClick={() => setViewingCommercialUser(null)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Briefcase size={20} color="var(--primary-600)" />
                <h3 style={{ fontSize: '1.15rem' }}>Commercial Details (Gewerbeangaben)</h3>
              </div>
              <button className="modal-close-btn" onClick={() => setViewingCommercialUser(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ overflowY: 'auto', flex: '1 1 auto', minHeight: 0 }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                Registered commercial information for landlord <strong>{viewingCommercialUser.name}</strong>:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ background: 'var(--secondary-50)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>COMPANY / FOUNDATION</span>
                  <strong style={{ fontSize: '0.95rem' }}>{viewingCommercialUser.company || 'Not provided'}</strong>
                </div>
                <div style={{ background: 'var(--secondary-50)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>TRADE REGISTER / FIRMENBUCHNUMMER (FN)</span>
                  <strong style={{ fontSize: '0.95rem' }}>{viewingCommercialUser.businessRegNumber || 'FN 498231 a'}</strong>
                </div>
                <div style={{ background: 'var(--secondary-50)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>TAX ID / VAT / UID-NUMMER</span>
                  <strong style={{ fontSize: '0.95rem' }}>{viewingCommercialUser.taxId || 'ATU73829104'}</strong>
                </div>
                <div style={{ background: 'var(--secondary-50)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>OFFICIAL BUSINESS ADDRESS</span>
                  <strong style={{ fontSize: '0.95rem' }}>{viewingCommercialUser.businessAddress || 'Welthandelsplatz 1, 1020 Wien'}</strong>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setViewingCommercialUser(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      {isCreateOpen && (
        <div className="modal-overlay" onClick={() => setIsCreateOpen(false)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h3>Create User Account</h3>
              <button className="modal-close-btn" onClick={() => setIsCreateOpen(false)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateUserSubmit} style={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto', minHeight: 0, overflow: 'hidden' }}>
              <div className="modal-body" style={{ overflowY: 'auto', flex: '1 1 auto', minHeight: 0 }}>
                <div className="form-group">
                  <label className="form-label">User Role *</label>
                  <select
                    className="form-select"
                    value={newUserData.role}
                    onChange={(e) => setNewUserData({ ...newUserData, role: e.target.value })}
                  >
                    <option value="student">Student (Renter)</option>
                    <option value="landlord">Landlord (Host / Housing Provider)</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      value={newUserData.name}
                      onChange={(e) => setNewUserData({ ...newUserData, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Username *</label>
                    <input
                      type="text"
                      required
                      className="form-input"
                      value={newUserData.username}
                      onChange={(e) => setNewUserData({ ...newUserData, username: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input
                      type="email"
                      required
                      className="form-input"
                      value={newUserData.email}
                      onChange={(e) => setNewUserData({ ...newUserData, email: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Password *</label>
                    <input
                      type="password"
                      required
                      className="form-input"
                      value={newUserData.password}
                      onChange={(e) => setNewUserData({ ...newUserData, password: e.target.value })}
                    />
                  </div>
                </div>

                {newUserData.role === 'student' && (
                  <div className="form-group">
                    <label className="form-label">University / College</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. University of Vienna"
                      value={newUserData.university}
                      onChange={(e) => setNewUserData({ ...newUserData, university: e.target.value })}
                    />
                  </div>
                )}

                {newUserData.role === 'landlord' && (
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
                    <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--primary-800)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Building2 size={16} />
                      <span>Commercial Information (Gewerbeangaben)</span>
                    </h4>
                    <div className="form-group">
                      <label className="form-label">Company Name *</label>
                      <input
                        type="text"
                        required
                        className="form-input"
                        placeholder="e.g. Vienna Student Living GmbH"
                        value={newUserData.company}
                        onChange={(e) => setNewUserData({ ...newUserData, company: e.target.value })}
                      />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                      <div className="form-group">
                        <label className="form-label">Firmenbuchnummer (FN) *</label>
                        <input
                          type="text"
                          required
                          className="form-input"
                          placeholder="e.g. FN 123456 a"
                          value={newUserData.businessRegNumber}
                          onChange={(e) => setNewUserData({ ...newUserData, businessRegNumber: e.target.value })}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">UID / Tax ID *</label>
                        <input
                          type="text"
                          required
                          className="form-input"
                          placeholder="e.g. ATU12345678"
                          value={newUserData.taxId}
                          onChange={(e) => setNewUserData({ ...newUserData, taxId: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Business Address *</label>
                      <input
                        type="text"
                        required
                        className="form-input"
                        placeholder="Street, Postal Code, City"
                        value={newUserData.businessAddress}
                        onChange={(e) => setNewUserData({ ...newUserData, businessAddress: e.target.value })}
                      />
                    </div>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input
                    type="tel"
                    className="form-input"
                    value={newUserData.phone}
                    onChange={(e) => setNewUserData({ ...newUserData, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="modal-overlay" onClick={() => setEditingUser(null)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit User: {editingUser.name}</h3>
              <button className="modal-close-btn" onClick={() => setEditingUser(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleUpdateUserSubmit} style={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto', minHeight: 0, overflow: 'hidden' }}>
              <div className="modal-body" style={{ overflowY: 'auto', flex: '1 1 auto', minHeight: 0 }}>
                <div className="form-group">
                  <label className="form-label">Name</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={editingUser.name}
                    onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    required
                    className="form-input"
                    value={editingUser.email}
                    onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select
                    className="form-select"
                    value={editingUser.role}
                    onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                  >
                    <option value="student">Student</option>
                    <option value="landlord">Landlord</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>

                {editingUser.role === 'student' ? (
                  <div className="form-group">
                    <label className="form-label">University / College</label>
                    <input
                      type="text"
                      className="form-input"
                      value={editingUser.university || ''}
                      onChange={(e) => setEditingUser({ ...editingUser, university: e.target.value })}
                    />
                  </div>
                ) : (
                  <div>
                    <div className="form-group">
                      <label className="form-label">Company / Organization</label>
                      <input
                        type="text"
                        className="form-input"
                        value={editingUser.company || ''}
                        onChange={(e) => setEditingUser({ ...editingUser, company: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">FN / Registration Number</label>
                      <input
                        type="text"
                        className="form-input"
                        value={editingUser.businessRegNumber || ''}
                        onChange={(e) => setEditingUser({ ...editingUser, businessRegNumber: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">UID / Tax ID</label>
                      <input
                        type="text"
                        className="form-input"
                        value={editingUser.taxId || ''}
                        onChange={(e) => setEditingUser({ ...editingUser, taxId: e.target.value })}
                      />
                    </div>
                  </div>
                )}

                <div className="form-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={Boolean(editingUser.verified)}
                      onChange={(e) => setEditingUser({ ...editingUser, verified: e.target.checked })}
                    />
                    <span>Mark profile as verified</span>
                  </label>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setEditingUser(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
