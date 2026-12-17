import React, { useState, useEffect } from 'react';
import {
  CheckCircle,
  XCircle,
  Clock,
  Building,
  Building2,
  User,
  Mail,
  Calendar,
  MessageSquare,
  Star,
  Key,
  ShieldCheck,
  Shield,
  AlertCircle,
  Home,
  LogOut,
  Edit3,
  Plus,
  Phone,
  MapPin,
  ChevronRight,
  Filter,
  Check,
  X,
  UserCheck,
  FileText,
  ClipboardCheck
} from 'lucide-react';
import { api } from '../services/api';

export function ApplicationsView({ currentUser, onOpenReview, onShowToast, onOpenChat, unreadChatCount = 0 }) {
  const [applications, setApplications] = useState([]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Landlord Dashboard State
  const [activeSubTab, setActiveSubTab] = useState('tenancy'); // 'tenancy' | 'inquiries'
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState('all');
  const [roomStatusFilter, setRoomStatusFilter] = useState('all'); // 'all' | 'occupied' | 'vacant'
  const [selectedListingFilter, setSelectedListingFilter] = useState('all');

  // Modals State
  const [assignModalApp, setAssignModalApp] = useState(null); // Application being assigned to a room
  const [assignFormData, setAssignFormData] = useState({
    unitId: '',
    unitNumber: '',
    leaseStartDate: '',
    leaseEndDate: '',
    contractPeriod: '5 Months (Winter Semester)',
    monthlyRent: ''
  });

  const [editUnitModal, setEditUnitModal] = useState(null); // { listingId, unit, isNew }
  const [unitFormData, setUnitFormData] = useState({
    unitNumber: '',
    floor: '1st Floor',
    status: 'available',
    tenantName: '',
    rentedFrom: '',
    rentedUntil: '',
    contractPeriod: 'Semester (6 Months)',
    availableFrom: ''
  });

  const [vacateConfirmModal, setVacateConfirmModal] = useState(null); // { listingId, unit }
  const [emailSentNotice, setEmailSentNotice] = useState(null);

  const isLandlord = currentUser?.role === 'landlord';

  const handleFakeSendEmail = (documentType) => {
    const userEmail = currentUser?.email || 'user@example.com';
    const message = `Email with all data has been send to ${userEmail}`;
    setEmailSentNotice(message);
    if (onShowToast) {
      onShowToast(message, 'success');
    }
  };

  const fetchData = async () => {
    if (!currentUser) return;
    setLoading(true);
    try {
      if (isLandlord) {
        // Fetch landlord applications and listings in parallel
        const [appRes, listRes] = await Promise.all([
          api.applications.getAll({ landlordId: currentUser.id }),
          api.listings.getAll({ landlordId: currentUser.id })
        ]);
        setApplications(appRes.applications || []);
        setListings(listRes.listings || []);
      } else {
        // Fetch student applications
        const appRes = await api.applications.getAll({ studentId: currentUser.id });
        setApplications(appRes.applications || []);
      }
    } catch (err) {
      onShowToast(`Error loading data: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentUser]);

  // Open Assign Modal for Landlord
  const handleOpenAssignModal = (app) => {
    const listing = listings.find((l) => l.id === app.listingId) || app.listing;
    let units = listing?.units || [];
    if (typeof units === 'string') {
      try {
        units = JSON.parse(units);
      } catch (e) {
        units = [];
      }
    }

    // Default to first available unit
    const firstAvailable = units.find((u) => u.status === 'available') || units[0];

    const todayStr = new Date().toISOString().split('T')[0];
    const defaultStart = app.moveInDate || listing?.availableFrom || todayStr;

    // Calculate default end date (approx 5 months for semester)
    let defaultEnd = '2027-02-28';
    try {
      const d = new Date(defaultStart);
      d.setMonth(d.getMonth() + 5);
      defaultEnd = d.toISOString().split('T')[0];
    } catch (e) {
      // ignore
    }

    setAssignFormData({
      unitId: firstAvailable ? firstAvailable.unitId : `unit_${Date.now()}`,
      unitNumber: firstAvailable ? firstAvailable.unitNumber : 'Studio 101',
      leaseStartDate: defaultStart,
      leaseEndDate: defaultEnd,
      contractPeriod: listing?.contractPeriod || '5 Months (Winter Semester)',
      monthlyRent: listing?.priceMonthly || ''
    });
    setAssignModalApp(app);
  };

  // Submit Room Assignment
  const handleConfirmAssignment = async (e) => {
    e.preventDefault();
    if (!assignModalApp) return;

    try {
      await api.applications.assignRoom(assignModalApp.id, {
        unitId: assignFormData.unitId,
        unitNumber: assignFormData.unitNumber,
        leaseStartDate: assignFormData.leaseStartDate,
        leaseEndDate: assignFormData.leaseEndDate,
        contractPeriod: assignFormData.contractPeriod,
        monthlyRent: Number(assignFormData.monthlyRent) || undefined
      });

      onShowToast(
        `Room "${assignFormData.unitNumber}" successfully assigned to ${
          assignModalApp.student?.name || assignModalApp.studentName || 'student'
        }!`,
        'success'
      );
      setAssignModalApp(null);
      fetchData();
    } catch (err) {
      onShowToast(`Assignment failed: ${err.message}`, 'error');
    }
  };

  // Decline Application
  const handleDeclineApplication = async (appId) => {
    if (!window.confirm('Are you sure you want to decline this inquiry?')) return;
    try {
      await api.applications.updateStatus(appId, 'rejected');
      onShowToast('Inquiry declined.', 'info');
      fetchData();
    } catch (err) {
      onShowToast(`Error: ${err.message}`, 'error');
    }
  };

  // Open Edit Unit Modal
  const handleOpenEditUnit = (listingId, unit = null) => {
    if (unit) {
      setUnitFormData({
        unitNumber: unit.unitNumber || '',
        floor: unit.floor || '1st Floor',
        status: unit.status || 'available',
        tenantName: unit.tenantName || '',
        rentedFrom: unit.rentedFrom || '',
        rentedUntil: unit.rentedUntil || '',
        contractPeriod: unit.contractPeriod || 'Semester (6 Months)',
        availableFrom: unit.availableFrom || ''
      });
      setEditUnitModal({ listingId, unit, isNew: false });
    } else {
      setUnitFormData({
        unitNumber: `Studio ${Math.floor(100 + Math.random() * 900)}`,
        floor: '1st Floor',
        status: 'available',
        tenantName: '',
        rentedFrom: '',
        rentedUntil: '',
        contractPeriod: 'Semester (6 Months)',
        availableFrom: new Date().toISOString().split('T')[0]
      });
      setEditUnitModal({ listingId, unit: null, isNew: true });
    }
  };

  // Save Unit Details
  const handleSaveUnit = async (e) => {
    e.preventDefault();
    if (!editUnitModal) return;

    const unitId = editUnitModal.unit?.unitId || `unit_${Date.now()}`;
    const payload = {
      action: 'update',
      unitNumber: unitFormData.unitNumber,
      floor: unitFormData.floor,
      status: unitFormData.status,
      tenantName: unitFormData.tenantName || undefined,
      rentedFrom: unitFormData.rentedFrom || undefined,
      rentedUntil: unitFormData.rentedUntil || undefined,
      contractPeriod: unitFormData.contractPeriod,
      availableFrom: unitFormData.availableFrom || undefined,
      availableFromNext: unitFormData.rentedUntil || unitFormData.availableFrom || undefined
    };

    try {
      await api.listings.manageUnit(editUnitModal.listingId, unitId, payload);
      onShowToast(`Room unit "${unitFormData.unitNumber}" updated successfully!`, 'success');
      setEditUnitModal(null);
      fetchData();
    } catch (err) {
      onShowToast(`Error saving unit: ${err.message}`, 'error');
    }
  };

  // Vacate Room Action
  const handleVacateRoom = async () => {
    if (!vacateConfirmModal) return;
    const { listingId, unit } = vacateConfirmModal;

    try {
      await api.listings.manageUnit(listingId, unit.unitId, {
        action: 'vacate',
        availableFrom: new Date().toISOString().split('T')[0]
      });
      onShowToast(`Room "${unit.unitNumber}" has been vacated and marked as available!`, 'success');
      setVacateConfirmModal(null);
      fetchData();
    } catch (err) {
      onShowToast(`Error vacating unit: ${err.message}`, 'error');
    }
  };

  if (!currentUser) {
    return (
      <div className="management-container" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
        <p>Please log in to view your applications or tenancy management dashboard.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="management-container" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
        <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--secondary-600)' }}>
          Loading dashboard & tenancy data...
        </div>
      </div>
    );
  }

  // Calculate Global Landlord Stats
  const allLandlordUnits = [];
  listings.forEach((listing) => {
    let units = listing.units;
    if (typeof units === 'string') {
      try {
        units = JSON.parse(units);
      } catch (e) {
        units = [];
      }
    }
    if (Array.isArray(units)) {
      units.forEach((u) => allLandlordUnits.push({ ...u, listingId: listing.id, listingTitle: listing.title }));
    }
  });

  const totalRooms = allLandlordUnits.length || listings.reduce((sum, l) => sum + (l.totalUnits || 1), 0);
  const occupiedRooms = allLandlordUnits.filter((u) => u.status === 'rented').length;
  const vacantRooms = Math.max(0, totalRooms - occupiedRooms);
  const pendingInquiriesCount = applications.filter((a) => a.status === 'pending').length;

  // Student: Check for Active Assigned Dorm (Strictly Private to Logged-in Student)
  const activeTenancy = !isLandlord ? applications.find((a) => a.status === 'accepted') : null;
  const otherApplications = !isLandlord ? applications.filter((a) => a.id !== activeTenancy?.id) : [];

  return (
    <div className="management-container" style={{ maxWidth: '1280px', margin: '1.5rem auto', padding: '0 1rem' }}>
      {/* Header */}
      <div className="management-header" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <img
            src="/logo.png"
            alt="DormMatch"
            style={{ height: '42px', width: 'auto', objectFit: 'contain' }}
          />
          <div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0, color: 'var(--secondary-900)' }}>
              {isLandlord ? 'Landlord Tenancy & Dorm Management' : 'My Dorm & Room Assignment'}
            </h2>
            <p style={{ color: 'var(--text-muted)', margin: '0.2rem 0 0', fontSize: '0.9rem' }}>
              {isLandlord
                ? 'Manage all rental periods, assign rooms to students, track room occupancy, and adjust leases.'
                : 'Your private accommodation dashboard, assigned room details, and application status.'}
            </p>
          </div>
        </div>
      </div>

      {/* LANDLORD MANAGEMENT DASHBOARD */}
      {isLandlord && (
        <>
          {/* Top KPI Stats Ribbon */}
          <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'var(--primary-100)', color: 'var(--primary-800)' }}>
                <Building2 size={24} />
              </div>
              <div>
                <div className="stat-val">{listings.length}</div>
                <div className="stat-label">Properties Managed</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#e0f2fe', color: '#0369a1' }}>
                <Home size={24} />
              </div>
              <div>
                <div className="stat-val">{totalRooms}</div>
                <div className="stat-label">Total Dorm Units</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#dcfce7', color: '#15803d' }}>
                <CheckCircle size={24} />
              </div>
              <div>
                <div className="stat-val">
                  {occupiedRooms}{' '}
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                    ({totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0}%)
                  </span>
                </div>
                <div className="stat-label">Occupied / Leased</div>
              </div>
            </div>

            <div className="stat-card" style={{ borderColor: pendingInquiriesCount > 0 ? '#f59e0b' : 'inherit' }}>
              <div className="stat-icon" style={{ background: '#fef3c7', color: '#b45309' }}>
                <Clock size={24} />
              </div>
              <div>
                <div className="stat-val" style={{ color: pendingInquiriesCount > 0 ? '#b45309' : 'inherit' }}>
                  {pendingInquiriesCount}
                </div>
                <div className="stat-label">Inquiries Awaiting Assignment</div>
              </div>
            </div>
          </div>

          {/* Landlord Live Chat Notification Banner */}
          {unreadChatCount > 0 && (
            <div
              style={{
                marginBottom: '1.5rem',
                background: 'linear-gradient(135deg, #eff6ff 0%, #e0e7ff 100%)',
                border: '1px solid #bfdbfe',
                borderRadius: '12px',
                padding: '1rem 1.25rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                boxShadow: '0 2px 8px rgba(59, 130, 246, 0.08)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <div style={{ background: 'var(--primary-600)', color: 'white', padding: '0.6rem', borderRadius: '10px', display: 'flex' }}>
                  <MessageSquare size={22} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: '#1e3a8a', fontSize: '1rem' }}>
                    You have {unreadChatCount} new live message{unreadChatCount > 1 ? 's' : ''}!
                  </div>
                  <div style={{ fontSize: '0.875rem', color: '#3b82f6' }}>
                    Prospective students have sent real-time inquiries regarding your dorm listings.
                  </div>
                </div>
              </div>
              <button
                id="btn-landlord-open-chat-banner"
                className="btn btn-primary"
                onClick={() => onOpenChat && onOpenChat()}
                style={{ whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}
              >
                <MessageSquare size={16} />
                <span>Open Live Chat</span>
              </button>
            </div>
          )}

          {/* Subtab Navigation */}
          <div
            style={{
              display: 'flex',
              gap: '0.75rem',
              borderBottom: '2px solid var(--border-color)',
              marginBottom: '1.5rem',
              overflowX: 'auto',
              paddingBottom: '0.2rem'
            }}
          >
            <button
              id="subtab-btn-tenancy"
              className={`nav-tab-btn ${activeSubTab === 'tenancy' ? 'active' : ''}`}
              onClick={() => setActiveSubTab('tenancy')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.65rem 1.25rem',
                fontSize: '0.95rem',
                fontWeight: 700,
                borderBottom: activeSubTab === 'tenancy' ? '3px solid var(--primary-600)' : '3px solid transparent',
                borderRadius: '6px 6px 0 0',
                background: activeSubTab === 'tenancy' ? 'white' : 'transparent',
                cursor: 'pointer'
              }}
            >
              <Key size={18} />
              <span>Room & Tenancy Management</span>
              <span
                style={{
                  background: 'var(--secondary-200)',
                  padding: '0.15rem 0.5rem',
                  borderRadius: '12px',
                  fontSize: '0.75rem',
                  fontWeight: 800
                }}
              >
                {totalRooms}
              </span>
            </button>

            <button
              id="subtab-btn-inquiries"
              className={`nav-tab-btn ${activeSubTab === 'inquiries' ? 'active' : ''}`}
              onClick={() => setActiveSubTab('inquiries')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.65rem 1.25rem',
                fontSize: '0.95rem',
                fontWeight: 700,
                borderBottom: activeSubTab === 'inquiries' ? '3px solid var(--primary-600)' : '3px solid transparent',
                borderRadius: '6px 6px 0 0',
                background: activeSubTab === 'inquiries' ? 'white' : 'transparent',
                cursor: 'pointer'
              }}
            >
              <UserCheck size={18} />
              <span>Inquiries & Room Assignment</span>
              {pendingInquiriesCount > 0 && (
                <span
                  style={{
                    background: '#f59e0b',
                    color: 'white',
                    padding: '0.15rem 0.5rem',
                    borderRadius: '12px',
                    fontSize: '0.75rem',
                    fontWeight: 800
                  }}
                >
                  {pendingInquiriesCount} new
                </span>
              )}
            </button>
          </div>

          {/* SUBTAB 1: ROOM & TENANCY MANAGEMENT */}
          {activeSubTab === 'tenancy' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Filter Toolbar */}
              <div
                style={{
                  background: 'white',
                  padding: '1rem',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                    Filter Property:
                  </span>
                  <select
                    className="filter-select"
                    value={selectedListingFilter}
                    onChange={(e) => setSelectedListingFilter(e.target.value)}
                    style={{ fontSize: '0.85rem', padding: '0.4rem 0.75rem', borderRadius: 'var(--radius-md)' }}
                  >
                    <option value="all">All Properties ({listings.length})</option>
                    {listings.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Status:</span>
                  <button
                    className={`btn btn-sm ${roomStatusFilter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setRoomStatusFilter('all')}
                  >
                    All ({totalRooms})
                  </button>
                  <button
                    className={`btn btn-sm ${roomStatusFilter === 'occupied' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setRoomStatusFilter('occupied')}
                  >
                    Occupied ({occupiedRooms})
                  </button>
                  <button
                    className={`btn btn-sm ${roomStatusFilter === 'vacant' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setRoomStatusFilter('vacant')}
                  >
                    Vacant ({vacantRooms})
                  </button>
                </div>
              </div>

              {/* Properties and their Unit Tables */}
              {listings
                .filter((l) => selectedListingFilter === 'all' || l.id === selectedListingFilter)
                .map((listing) => {
                  let units = listing.units;
                  if (typeof units === 'string') {
                    try {
                      units = JSON.parse(units);
                    } catch (e) {
                      units = [];
                    }
                  }
                  if (!Array.isArray(units)) units = [];

                  // Filter by status if requested
                  const filteredUnits = units.filter((u) => {
                    if (roomStatusFilter === 'occupied') return u.status === 'rented';
                    if (roomStatusFilter === 'vacant') return u.status !== 'rented';
                    return true;
                  });

                  const listingOccupied = units.filter((u) => u.status === 'rented').length;
                  const listingTotal = units.length || listing.totalUnits || 1;
                  const listingVacant = Math.max(0, listingTotal - listingOccupied);

                  return (
                    <div
                      key={listing.id}
                      style={{
                        background: 'white',
                        borderRadius: 'var(--radius-lg)',
                        border: '1px solid var(--border-color)',
                        overflow: 'hidden',
                        boxShadow: 'var(--shadow-sm)'
                      }}
                    >
                      {/* Property Header Banner */}
                      <div
                        style={{
                          padding: '1.25rem 1.5rem',
                          background: 'linear-gradient(to right, #f8fafc, #f1f5f9)',
                          borderBottom: '1px solid var(--border-color)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '1rem',
                          flexWrap: 'wrap'
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                            <span className="badge badge-verified" style={{ fontSize: '0.75rem' }}>
                              {listing.roomType}
                            </span>
                            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                              <MapPin size={14} style={{ display: 'inline', verticalAlign: '-2px' }} />{' '}
                              {listing.district}, {listing.city}
                            </span>
                          </div>
                          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: 'var(--secondary-900)' }}>
                            {listing.title}
                          </h3>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                          <div style={{ textAlign: 'right', fontSize: '0.85rem' }}>
                            <div style={{ fontWeight: 800, color: 'var(--secondary-900)' }}>
                              {listingOccupied} / {listingTotal} Units Leased
                            </div>
                            <span style={{ color: listingVacant > 0 ? '#15803d' : '#94a3b8', fontWeight: 600 }}>
                              {listingVacant > 0 ? `${listingVacant} Vacant Ready` : 'Fully Booked'}
                            </span>
                          </div>

                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleOpenEditUnit(listing.id, null)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                          >
                            <Plus size={16} />
                            <span>Add Room Unit</span>
                          </button>
                        </div>
                      </div>

                      {/* Units Table */}
                      {filteredUnits.length === 0 ? (
                        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                          No units match the selected status filter in this property.
                        </div>
                      ) : (
                        <div style={{ overflowX: 'auto' }}>
                          <table className="custom-table" style={{ margin: 0 }}>
                            <thead>
                              <tr>
                                <th>Room Unit / Floor</th>
                                <th>Current Status</th>
                                <th>Assigned Tenant</th>
                                <th>Lease Period / Schedule</th>
                                <th>Contract Term</th>
                                <th style={{ textAlign: 'right' }}>Management Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {filteredUnits.map((unit) => {
                                const isOccupied = unit.status === 'rented';

                                return (
                                  <tr key={unit.unitId || unit.unitNumber}>
                                    <td>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                        <div
                                          style={{
                                            width: '10px',
                                            height: '10px',
                                            borderRadius: '50%',
                                            backgroundColor: isOccupied ? '#10b981' : '#38bdf8'
                                          }}
                                        />
                                        <div>
                                          <strong style={{ fontSize: '0.92rem', color: 'var(--secondary-900)' }}>
                                            {unit.unitNumber}
                                          </strong>
                                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                            {unit.floor || 'Standard Floor'}
                                          </div>
                                        </div>
                                      </div>
                                    </td>

                                    <td>
                                      {isOccupied ? (
                                        <span
                                          className="badge"
                                          style={{
                                            background: '#dcfce7',
                                            color: '#15803d',
                                            fontSize: '0.78rem',
                                            padding: '0.25rem 0.6rem',
                                            fontWeight: 700
                                          }}
                                        >
                                          <CheckCircle size={13} style={{ marginRight: '4px' }} />
                                          Occupied
                                        </span>
                                      ) : (
                                        <span
                                          className="badge"
                                          style={{
                                            background: '#e0f2fe',
                                            color: '#0369a1',
                                            fontSize: '0.78rem',
                                            padding: '0.25rem 0.6rem',
                                            fontWeight: 700
                                          }}
                                        >
                                          <Home size={13} style={{ marginRight: '4px' }} />
                                          Vacant (Available)
                                        </span>
                                      )}
                                    </td>

                                    <td>
                                      {isOccupied ? (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                          <User size={15} color="var(--primary-700)" />
                                          <strong style={{ color: 'var(--secondary-900)' }}>
                                            {unit.tenantName || 'Assigned Tenant'}
                                          </strong>
                                        </div>
                                      ) : (
                                        <span style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.85rem' }}>
                                          No tenant assigned
                                        </span>
                                      )}
                                    </td>

                                    <td>
                                      {isOccupied ? (
                                        <div>
                                          <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>
                                            {unit.rentedFrom || '2026-10-01'} → {unit.rentedUntil || '2027-02-28'}
                                          </div>
                                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                            Free from:{' '}
                                            <span style={{ color: 'var(--primary-700)', fontWeight: 700 }}>
                                              {unit.availableFromNext || unit.rentedUntil || 'Next Term'}
                                            </span>
                                          </div>
                                        </div>
                                      ) : (
                                        <div style={{ color: '#0369a1', fontWeight: 600, fontSize: '0.85rem' }}>
                                          Ready for move-in from {unit.availableFrom || 'Now'}
                                        </div>
                                      )}
                                    </td>

                                    <td>
                                      <span style={{ fontSize: '0.82rem', color: 'var(--secondary-700)' }}>
                                        {unit.contractPeriod || listing.contractPeriod || 'Semester (6 Months)'}
                                      </span>
                                    </td>

                                    <td style={{ textAlign: 'right' }}>
                                      <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                                        <button
                                          className="btn btn-secondary btn-sm"
                                          onClick={() => handleOpenEditUnit(listing.id, unit)}
                                          title="Edit room unit, tenant, or lease dates"
                                          style={{ padding: '0.35rem 0.65rem' }}
                                        >
                                          <Edit3 size={14} />
                                          <span>Edit Dates</span>
                                        </button>

                                        {isOccupied ? (
                                          <button
                                            className="btn btn-secondary btn-sm"
                                            onClick={() => setVacateConfirmModal({ listingId: listing.id, unit })}
                                            title="Check-out tenant and release room back to available inventory"
                                            style={{
                                              padding: '0.35rem 0.65rem',
                                              color: 'var(--danger-600)',
                                              borderColor: '#fca5a5'
                                            }}
                                          >
                                            <LogOut size={14} />
                                            <span>Vacate</span>
                                          </button>
                                        ) : (
                                          <button
                                            className="btn btn-primary btn-sm"
                                            onClick={() => {
                                              setActiveSubTab('inquiries');
                                              setInquiryStatusFilter('pending');
                                            }}
                                            title="Assign an applicant to this vacant room"
                                            style={{ padding: '0.35rem 0.65rem' }}
                                          >
                                            <Key size={14} />
                                            <span>Assign</span>
                                          </button>
                                        )}
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          )}

          {/* SUBTAB 2: INQUIRIES & ROOM ASSIGNMENT */}
          {activeSubTab === 'inquiries' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Filter Tabs */}
              <div
                style={{
                  display: 'flex',
                  gap: '0.5rem',
                  alignItems: 'center',
                  background: 'white',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-color)',
                  flexWrap: 'wrap'
                }}
              >
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginRight: '0.5rem' }}>
                  Filter Applications:
                </span>
                <button
                  className={`btn btn-sm ${inquiryStatusFilter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setInquiryStatusFilter('all')}
                >
                  All ({applications.length})
                </button>
                <button
                  className={`btn btn-sm ${inquiryStatusFilter === 'pending' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setInquiryStatusFilter('pending')}
                >
                  Pending Review ({pendingInquiriesCount})
                </button>
                <button
                  className={`btn btn-sm ${inquiryStatusFilter === 'accepted' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setInquiryStatusFilter('accepted')}
                >
                  Assigned & Leased ({applications.filter((a) => a.status === 'accepted').length})
                </button>
                <button
                  className={`btn btn-sm ${inquiryStatusFilter === 'rejected' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setInquiryStatusFilter('rejected')}
                >
                  Declined ({applications.filter((a) => a.status === 'rejected').length})
                </button>
              </div>

              {/* Inquiries List */}
              {applications
                .filter((app) => inquiryStatusFilter === 'all' || app.status === inquiryStatusFilter)
                .length === 0 ? (
                <div
                  style={{
                    background: 'white',
                    padding: '3rem 2rem',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px dashed var(--border-color)',
                    textAlign: 'center'
                  }}
                >
                  <p style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                    No applications match this filter
                  </p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    Incoming student requests to rent your dorm rooms will appear here.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {applications
                    .filter((app) => inquiryStatusFilter === 'all' || app.status === inquiryStatusFilter)
                    .map((app) => {
                      const isPending = app.status === 'pending';
                      const isAccepted = app.status === 'accepted';

                      return (
                        <div
                          key={app.id}
                          id={`application-item-${app.id}`}
                          style={{
                            background: 'white',
                            borderRadius: 'var(--radius-lg)',
                            border: isAccepted
                              ? '2px solid #86efac'
                              : isPending
                              ? '1px solid var(--border-color)'
                              : '1px solid var(--border-color)',
                            padding: '1.25rem',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1rem',
                            boxShadow: 'var(--shadow-sm)'
                          }}
                        >
                          {/* Card Header */}
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'flex-start',
                              flexWrap: 'wrap',
                              gap: '0.75rem'
                            }}
                          >
                            <div>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', fontWeight: 700 }}>
                                PROPERTY LISTING
                              </span>
                              <strong style={{ fontSize: '1.15rem', color: 'var(--secondary-900)' }}>
                                {app.listing?.title || app.listingTitle || 'Student Accommodation'}
                              </strong>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              {isAccepted && (
                                <span
                                  className="badge"
                                  style={{
                                    background: '#dcfce7',
                                    color: '#15803d',
                                    fontSize: '0.85rem',
                                    padding: '0.4rem 0.85rem',
                                    fontWeight: 700
                                  }}
                                >
                                  <CheckCircle size={16} style={{ marginRight: '5px' }} />
                                  <span>Lease Confirmed & Room Assigned</span>
                                </span>
                              )}
                              {app.status === 'rejected' && (
                                <span
                                  className="badge"
                                  style={{
                                    background: '#fee2e2',
                                    color: '#b91c1c',
                                    fontSize: '0.85rem',
                                    padding: '0.4rem 0.85rem'
                                  }}
                                >
                                  <XCircle size={16} style={{ marginRight: '5px' }} />
                                  <span>Inquiry Declined</span>
                                </span>
                              )}
                              {isPending && (
                                <span
                                  className="badge badge-landlord"
                                  style={{ fontSize: '0.85rem', padding: '0.4rem 0.85rem' }}
                                >
                                  <Clock size={16} style={{ marginRight: '5px' }} />
                                  <span>Awaiting Review & Room Assignment</span>
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Room Assignment Banner if Accepted */}
                          {isAccepted && (
                            <div
                              style={{
                                background: '#f0fdf4',
                                border: '1px solid #bbf7d0',
                                padding: '0.85rem 1.25rem',
                                borderRadius: 'var(--radius-md)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                flexWrap: 'wrap',
                                gap: '0.75rem'
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div
                                  style={{
                                    width: '36px',
                                    height: '36px',
                                    borderRadius: '8px',
                                    backgroundColor: '#22c55e',
                                    color: 'white',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}
                                >
                                  <Key size={20} />
                                </div>
                                <div>
                                  <div style={{ fontSize: '0.75rem', color: '#166534', fontWeight: 700 }}>
                                    CONFIRMED ROOM ASSIGNMENT
                                  </div>
                                  <strong style={{ fontSize: '1.05rem', color: '#14532d' }}>
                                    {app.assignedUnitNumber || 'Assigned Studio Unit'}
                                  </strong>
                                </div>
                              </div>

                              <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', color: '#166534' }}>
                                <div>
                                  <span style={{ display: 'block', fontSize: '0.72rem', opacity: 0.8 }}>LEASE PERIOD</span>
                                  <strong>
                                    {app.leaseStartDate || app.moveInDate} → {app.leaseEndDate || 'End of Term'}
                                  </strong>
                                </div>
                                <div>
                                  <span style={{ display: 'block', fontSize: '0.72rem', opacity: 0.8 }}>CONTRACT</span>
                                  <strong>{app.contractPeriod || 'Semester'}</strong>
                                </div>
                                <div>
                                  <span style={{ display: 'block', fontSize: '0.72rem', opacity: 0.8 }}>RENT</span>
                                  <strong>€{app.monthlyRent || app.listing?.priceMonthly}/mo</strong>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Student Details Grid */}
                          <div
                            style={{
                              background: 'var(--secondary-50)',
                              padding: '0.85rem 1rem',
                              borderRadius: 'var(--radius-md)',
                              display: 'grid',
                              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                              gap: '0.75rem',
                              fontSize: '0.85rem'
                            }}
                          >
                            <div>
                              <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>
                                APPLICANT
                              </span>
                              <strong>{app.student?.name || app.studentName || 'Student Applicant'}</strong>
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                {app.student?.university || app.studentUniversity || 'Student'}
                              </div>
                            </div>

                            <div>
                              <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>
                                CONTACT EMAIL & PHONE
                              </span>
                              <div>{app.student?.email || app.studentEmail || 'No email'}</div>
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                {app.student?.phone || app.studentPhone || 'No phone'}
                              </div>
                            </div>

                            <div>
                              <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>
                                REQUESTED MOVE-IN
                              </span>
                              <strong style={{ color: 'var(--primary-800)' }}>from {app.moveInDate}</strong>
                            </div>
                          </div>

                          {/* Applicant's Message */}
                          <div
                            style={{
                              fontSize: '0.9rem',
                              color: 'var(--secondary-700)',
                              borderLeft: '3px solid var(--primary-500)',
                              paddingLeft: '0.75rem'
                            }}
                          >
                            <p style={{ fontStyle: 'italic', margin: 0 }}>"{app.message}"</p>
                          </div>

                          {/* Action Buttons for Landlord */}
                          <div
                            style={{
                              display: 'flex',
                              gap: '0.75rem',
                              justifyContent: 'flex-end',
                              borderTop: '1px solid var(--border-color)',
                              paddingTop: '0.75rem',
                              alignItems: 'center'
                            }}
                          >
                            {/* Live Chat with Applicant button */}
                            <button
                              id={`btn-chat-applicant-${app.id}`}
                              className="btn btn-secondary btn-sm"
                              onClick={() => onOpenChat && onOpenChat({
                                studentId: app.studentId,
                                studentName: app.student?.name || 'Applicant',
                                listingId: app.listingId,
                                listingTitle: app.listing?.title || app.listingTitle
                              })}
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                              title={`Live chat with ${app.student?.name || 'applicant'}`}
                            >
                              <MessageSquare size={14} />
                              <span>Live Chat</span>
                            </button>

                            {isPending && (
                              <>
                                <button
                                  id={`btn-reject-app-${app.id}`}
                                  className="btn btn-secondary btn-sm"
                                  style={{ color: 'var(--danger-600)', borderColor: '#fca5a5' }}
                                  onClick={() => handleDeclineApplication(app.id)}
                                >
                                  <XCircle size={15} />
                                  <span>Decline Inquiry</span>
                                </button>

                                <button
                                  id={`btn-assign-room-app-${app.id}`}
                                  className="btn btn-primary btn-sm"
                                  onClick={() => handleOpenAssignModal(app)}
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.4rem',
                                    fontWeight: 700
                                  }}
                                >
                                  <Key size={15} />
                                  <span>Assign Room & Confirm Lease</span>
                                </button>
                              </>
                            )}

                            {isAccepted && (
                              <button
                                className="btn btn-secondary btn-sm"
                                onClick={() => {
                                  setActiveSubTab('tenancy');
                                  setSelectedListingFilter(app.listingId);
                                }}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                              >
                                <Edit3 size={14} />
                                <span>Manage Room Tenancy in Inventory</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* STUDENT VIEW: STRICTLY PRIVATE ACTIVE DORM RESIDENCE & INQUIRIES */}
      {!isLandlord && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* 1. CONFIDENTIAL ACTIVE DORM ASSIGNMENT (Only shown to this logged-in student) */}
          {activeTenancy ? (
            <div
              style={{
                background: 'linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%)',
                borderRadius: 'var(--radius-xl)',
                border: '2px solid #86efac',
                padding: '1.75rem',
                boxShadow: '0 8px 30px rgba(34, 197, 94, 0.12)',
                position: 'relative'
              }}
            >
              {/* Privacy badge */}
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  background: '#dcfce7',
                  color: '#15803d',
                  padding: '0.35rem 0.75rem',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  marginBottom: '1rem'
                }}
              >
                <ShieldCheck size={16} />
                <span>Confidential Record • Visible only to you ({currentUser.name})</span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: '1.5rem',
                  alignItems: 'center'
                }}
              >
                {/* Dorm & Room Highlight */}
                <div>
                  <span
                    style={{
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: '#16a34a',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}
                  >
                    Your Current Assigned Residence
                  </span>

                  <h3
                    style={{
                      fontSize: '1.45rem',
                      fontWeight: 800,
                      color: 'var(--secondary-900)',
                      margin: '0.25rem 0 0.5rem',
                      lineHeight: 1.3
                    }}
                  >
                    {activeTenancy.listing?.title || activeTenancy.listingTitle || 'Student Accommodation'}
                  </h3>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
                    <MapPin size={16} />
                    <span>
                      {activeTenancy.listing?.address}, {activeTenancy.listing?.district},{' '}
                      {activeTenancy.listing?.city}
                    </span>
                  </div>

                  {/* Room Highlight Callout */}
                  <div
                    style={{
                      background: 'white',
                      border: '2px solid var(--primary-500)',
                      padding: '1rem 1.25rem',
                      borderRadius: 'var(--radius-lg)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      boxShadow: 'var(--shadow-sm)',
                      marginBottom: '1rem'
                    }}
                  >
                    <div
                      style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: 'var(--radius-md)',
                        background: 'var(--primary-600)',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      <Key size={24} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                        YOUR ASSIGNED ROOM
                      </div>
                      <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--secondary-900)' }}>
                        {activeTenancy.assignedUnitNumber || 'Studio 101'}
                      </div>
                    </div>
                  </div>

                  {/* Lease Specs */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                      gap: '0.75rem',
                      fontSize: '0.85rem'
                    }}
                  >
                    <div style={{ background: 'white', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem', display: 'block' }}>LEASE DURATION</span>
                      <strong>
                        {activeTenancy.leaseStartDate || '2026-10-01'} → {activeTenancy.leaseEndDate || '2027-02-28'}
                      </strong>
                    </div>

                    <div style={{ background: 'white', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem', display: 'block' }}>TERM</span>
                      <strong>{activeTenancy.contractPeriod || '5 Months (Winter Semester)'}</strong>
                    </div>

                    <div style={{ background: 'white', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem', display: 'block' }}>MONTHLY RENT</span>
                      <strong style={{ color: 'var(--primary-700)' }}>
                        €{activeTenancy.monthlyRent || activeTenancy.listing?.priceMonthly || 495}/mo
                      </strong>
                    </div>
                  </div>

                  {/* Tenancy Documents & Move-in Actions */}
                  <div style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                      <button
                        id="btn-send-contract"
                        className="btn btn-secondary"
                        onClick={() => handleFakeSendEmail('contract')}
                        style={{
                          flex: '1 1 calc(50% - 0.4rem)',
                          minWidth: '160px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.45rem',
                          padding: '0.65rem 0.85rem',
                          fontSize: '0.875rem',
                          fontWeight: 600,
                          background: 'white',
                          border: '1px solid var(--border-color)',
                          cursor: 'pointer'
                        }}
                      >
                        <FileText size={16} />
                        <span>Send me the Contract</span>
                      </button>

                      <button
                        id="btn-send-checklist"
                        className="btn btn-secondary"
                        onClick={() => handleFakeSendEmail('checklist')}
                        style={{
                          flex: '1 1 calc(50% - 0.4rem)',
                          minWidth: '160px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.45rem',
                          padding: '0.65rem 0.85rem',
                          fontSize: '0.875rem',
                          fontWeight: 600,
                          background: 'white',
                          border: '1px solid var(--border-color)',
                          cursor: 'pointer'
                        }}
                      >
                        <ClipboardCheck size={16} />
                        <span>Send me the checklist</span>
                      </button>
                    </div>

                    {emailSentNotice && (
                      <div
                        id="email-sent-notice"
                        style={{
                          background: '#ecfdf5',
                          border: '1px solid #86efac',
                          color: '#15803d',
                          borderRadius: 'var(--radius-md)',
                          padding: '0.65rem 0.85rem',
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}
                      >
                        <CheckCircle size={16} color="#16a34a" />
                        <span>{emailSentNotice}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Landlord Contact Info Card */}
                <div
                  style={{
                    background: 'white',
                    padding: '1.25rem',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--border-color)',
                    boxShadow: 'var(--shadow-sm)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                    <img
                      src={
                        activeTenancy.listing?.landlord?.avatar ||
                        'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80'
                      }
                      alt="Landlord"
                      style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                        YOUR OFFICIAL LANDLORD
                      </span>
                      <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--secondary-900)' }}>
                        {activeTenancy.listing?.landlord?.name || 'Campus Living Vienna (Mr. Gruber)'}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--primary-700)' }}>
                        {activeTenancy.listing?.landlord?.company || 'Campus Living Real Estate GmbH'}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Mail size={15} color="var(--text-muted)" />
                      <span>{activeTenancy.listing?.landlord?.email || 'gruber@campusliving-vienna.at'}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Phone size={15} color="var(--text-muted)" />
                      <span>{activeTenancy.listing?.landlord?.phone || '+43 1 5051234'}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Building size={15} color="var(--text-muted)" />
                      <span>{activeTenancy.listing?.landlord?.businessAddress || 'Welthandelsplatz 1, 1020 Wien'}</span>
                    </div>
                  </div>

                  <button
                    className="btn btn-secondary"
                    style={{ width: '100%', justifyContent: 'center', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    onClick={() => onOpenChat && onOpenChat({
                      landlordId: activeTenancy.listing?.landlordId || activeTenancy.listing?.landlord?.id,
                      landlordName: activeTenancy.listing?.landlord?.name || 'Landlord',
                      listingId: activeTenancy.listingId,
                      listingTitle: activeTenancy.listing?.title
                    })}
                  >
                    <MessageSquare size={16} />
                    <span>Live Chat with Landlord</span>
                  </button>

                  <button
                    className="btn btn-primary"
                    style={{ width: '100%', justifyContent: 'center' }}
                    onClick={() => onOpenReview(activeTenancy)}
                  >
                    <Star size={16} />
                    <span>Rate Accommodation (Verified Review)</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div
              style={{
                background: 'white',
                padding: '2.5rem 1.5rem',
                borderRadius: 'var(--radius-lg)',
                border: '1px dashed var(--border-color)',
                textAlign: 'center'
              }}
            >
              <Home size={36} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem' }} />
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, margin: '0 0 0.5rem' }}>
                No active dorm room assignment yet
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '500px', margin: '0 auto' }}>
                Once a landlord accepts your application and assigns you to a specific room unit, your private tenancy card
                will appear here.
              </p>
            </div>
          )}

          {/* 2. ALL INQUIRIES & APPLICATIONS HISTORY */}
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1rem', color: 'var(--secondary-900)' }}>
              My Applications & Inquiries History
            </h3>

            {otherApplications.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No other pending or past applications on file.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {otherApplications.map((app) => (
                  <div
                    key={app.id}
                    style={{
                      background: 'white',
                      padding: '1.25rem',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.75rem'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <strong style={{ fontSize: '1.05rem', color: 'var(--secondary-900)' }}>
                        {app.listing?.title || app.listingTitle || 'Student Accommodation'}
                      </strong>

                      {app.status === 'pending' && (
                        <span className="badge badge-landlord" style={{ fontSize: '0.8rem' }}>
                          <Clock size={14} style={{ marginRight: '4px' }} />
                          Under Landlord Review
                        </span>
                      )}
                      {app.status === 'rejected' && (
                        <span
                          className="badge"
                          style={{ background: '#fee2e2', color: '#b91c1c', fontSize: '0.8rem' }}
                        >
                          <XCircle size={14} style={{ marginRight: '4px' }} />
                          Declined
                        </span>
                      )}
                    </div>

                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Requested move-in: <strong>{app.moveInDate}</strong>
                    </div>

                    <p style={{ fontSize: '0.88rem', fontStyle: 'italic', margin: 0, color: 'var(--secondary-700)' }}>
                      "{app.message}"
                    </p>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.75rem' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => onOpenChat && onOpenChat({
                          landlordId: app.listing?.landlordId || app.listing?.landlord?.id,
                          landlordName: app.listing?.landlord?.name || 'Landlord',
                          listingId: app.listingId,
                          listingTitle: app.listing?.title
                        })}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                      >
                        <MessageSquare size={14} />
                        <span>Live Chat with Landlord</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: LANDLORD ROOM ASSIGNMENT MODAL                                  */}
      {/* ========================================================================= */}
      {assignModalApp && (
        <div
          className="modal-backdrop"
          onClick={() => setAssignModalApp(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'white',
              borderRadius: 'var(--radius-xl)',
              maxWidth: '560px',
              width: '100%',
              padding: '1.75rem',
              boxShadow: 'var(--shadow-xl)',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                    background: 'var(--primary-600)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Key size={20} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>Assign Room & Confirm Lease</h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Assign applicant to a specific room unit and set lease duration
                  </span>
                </div>
              </div>
              <button
                className="modal-close-btn"
                onClick={() => setAssignModalApp(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Applicant Summary */}
            <div
              style={{
                background: 'var(--secondary-50)',
                padding: '0.85rem 1rem',
                borderRadius: 'var(--radius-md)',
                marginBottom: '1.25rem',
                fontSize: '0.85rem'
              }}
            >
              <div>
                <strong>{assignModalApp.student?.name || assignModalApp.studentName}</strong> (
                {assignModalApp.student?.university || 'Student'})
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                Requested Move-In: <strong>{assignModalApp.moveInDate}</strong>
              </div>
            </div>

            <form onSubmit={handleConfirmAssignment}>
              {/* Select Unit */}
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.88rem' }}>
                  Select Room Unit to Assign:
                </label>
                {(() => {
                  const listing = listings.find((l) => l.id === assignModalApp.listingId) || assignModalApp.listing;
                  let units = listing?.units || [];
                  if (typeof units === 'string') {
                    try {
                      units = JSON.parse(units);
                    } catch (e) {
                      units = [];
                    }
                  }
                  return (
                    <select
                      className="form-input"
                      value={assignFormData.unitNumber}
                      onChange={(e) => {
                        const selectedNum = e.target.value;
                        const match = units.find((u) => u.unitNumber === selectedNum);
                        setAssignFormData({
                          ...assignFormData,
                          unitNumber: selectedNum,
                          unitId: match ? match.unitId : `unit_${Date.now()}`
                        });
                      }}
                      required
                    >
                      {units.map((u) => (
                        <option key={u.unitId || u.unitNumber} value={u.unitNumber}>
                          {u.unitNumber} ({u.floor || 'Standard'}) — {u.status === 'rented' ? 'Occupied' : 'Vacant'}
                        </option>
                      ))}
                      {units.length === 0 && <option value="Studio 101">Studio 101 (Default)</option>}
                    </select>
                  );
                })()}
              </div>

              {/* Lease Dates Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                    Lease Start Date:
                  </label>
                  <input
                    type="date"
                    className="form-input"
                    value={assignFormData.leaseStartDate}
                    onChange={(e) => setAssignFormData({ ...assignFormData, leaseStartDate: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                    Lease End Date:
                  </label>
                  <input
                    type="date"
                    className="form-input"
                    value={assignFormData.leaseEndDate}
                    onChange={(e) => setAssignFormData({ ...assignFormData, leaseEndDate: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* Contract Term & Monthly Rent */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                    Contract Term:
                  </label>
                  <select
                    className="form-input"
                    value={assignFormData.contractPeriod}
                    onChange={(e) => setAssignFormData({ ...assignFormData, contractPeriod: e.target.value })}
                  >
                    <option value="5 Months (Winter Semester)">5 Months (Winter Semester)</option>
                    <option value="6 Months (Summer Semester)">6 Months (Summer Semester)</option>
                    <option value="12 Months (Full Academic Year)">12 Months (Full Academic Year)</option>
                    <option value="Flexible / Monthly">Flexible / Monthly</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                    Monthly Rent (€):
                  </label>
                  <input
                    type="number"
                    className="form-input"
                    value={assignFormData.monthlyRent}
                    onChange={(e) => setAssignFormData({ ...assignFormData, monthlyRent: e.target.value })}
                    placeholder="495"
                    required
                  />
                </div>
              </div>

              {/* Modal Buttons */}
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setAssignModalApp(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ fontWeight: 700 }}>
                  <Check size={16} />
                  <span>Confirm Room Assignment</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: EDIT ROOM UNIT & LEASE DATES                                     */}
      {/* ========================================================================= */}
      {editUnitModal && (
        <div
          className="modal-backdrop"
          onClick={() => setEditUnitModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'white',
              borderRadius: 'var(--radius-xl)',
              maxWidth: '520px',
              width: '100%',
              padding: '1.75rem',
              boxShadow: 'var(--shadow-xl)',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '8px',
                    background: 'var(--primary-600)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Edit3 size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>
                    {editUnitModal.isNew ? 'Add Room Unit' : `Manage Unit ${unitFormData.unitNumber}`}
                  </h3>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Adjust occupancy, tenant, or rental period dates
                  </span>
                </div>
              </div>
              <button
                className="modal-close-btn"
                onClick={() => setEditUnitModal(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveUnit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                    Room Number / Name:
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    value={unitFormData.unitNumber}
                    onChange={(e) => setUnitFormData({ ...unitFormData, unitNumber: e.target.value })}
                    placeholder="Studio 101"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                    Floor Level:
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    value={unitFormData.floor}
                    onChange={(e) => setUnitFormData({ ...unitFormData, floor: e.target.value })}
                    placeholder="1st Floor"
                  />
                </div>
              </div>

              {/* Status & Tenant Name */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                    Status:
                  </label>
                  <select
                    className="form-input"
                    value={unitFormData.status}
                    onChange={(e) => setUnitFormData({ ...unitFormData, status: e.target.value })}
                  >
                    <option value="available">Vacant (Available)</option>
                    <option value="rented">Occupied (Leased)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                    Tenant Name:
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    value={unitFormData.tenantName}
                    onChange={(e) =>
                      setUnitFormData({
                        ...unitFormData,
                        tenantName: e.target.value,
                        status: e.target.value ? 'rented' : unitFormData.status
                      })
                    }
                    placeholder="Sophie M. (leave empty if vacant)"
                  />
                </div>
              </div>

              {/* Rented From & Until Dates */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                    Leased From:
                  </label>
                  <input
                    type="date"
                    className="form-input"
                    value={unitFormData.rentedFrom}
                    onChange={(e) => setUnitFormData({ ...unitFormData, rentedFrom: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                    Leased Until:
                  </label>
                  <input
                    type="date"
                    className="form-input"
                    value={unitFormData.rentedUntil}
                    onChange={(e) => setUnitFormData({ ...unitFormData, rentedUntil: e.target.value })}
                  />
                </div>
              </div>

              {/* Contract Term */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label" style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                  Contract Period:
                </label>
                <input
                  type="text"
                  className="form-input"
                  value={unitFormData.contractPeriod}
                  onChange={(e) => setUnitFormData({ ...unitFormData, contractPeriod: e.target.value })}
                  placeholder="5 Months (Winter Semester)"
                />
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditUnitModal(null)}
                >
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

      {/* ========================================================================= */}
      {/* MODAL 3: CONFIRM VACATE ROOM                                              */}
      {/* ========================================================================= */}
      {vacateConfirmModal && (
        <div
          className="modal-backdrop"
          onClick={() => setVacateConfirmModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'white',
              borderRadius: 'var(--radius-xl)',
              maxWidth: '440px',
              width: '100%',
              padding: '1.75rem',
              boxShadow: 'var(--shadow-xl)',
              textAlign: 'center'
            }}
          >
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                background: '#fee2e2',
                color: '#b91c1c',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1rem'
              }}
            >
              <LogOut size={24} />
            </div>

            <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.25rem', fontWeight: 800 }}>
              Vacate Room "{vacateConfirmModal.unit?.unitNumber}"?
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: '0 0 1.5rem' }}>
              This will check out tenant <strong>{vacateConfirmModal.unit?.tenantName || 'current tenant'}</strong>, release
              the room, and automatically mark it as available for new student applications.
            </p>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button
                className="btn btn-secondary"
                onClick={() => setVacateConfirmModal(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleVacateRoom}
                style={{ background: '#dc2626', borderColor: '#dc2626' }}
              >
                Yes, Vacate Room
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
