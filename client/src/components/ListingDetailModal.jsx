import React, { useState, useEffect } from 'react';
import {
  X,
  MapPin,
  GraduationCap,
  ShieldCheck,
  Check,
  Calendar,
  Building,
  Building2,
  Euro,
  Send,
  User,
  Star,
  Users,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  MessageSquare
} from 'lucide-react';
import { api } from '../services/api';

export function ListingDetailModal({ listing, isOpen, onClose, onApply, currentUser, onOpenChat }) {
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [selectedCalendarMonth, setSelectedCalendarMonth] = useState(null);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isInventoryOpen, setIsInventoryOpen] = useState(false);

  useEffect(() => {
    if (isOpen && listing?.id) {
      setLoadingReviews(true);
      setSelectedUnit(null);
      setSelectedCalendarMonth(null);
      api.reviews.getByListing(listing.id)
        .then((res) => {
          setReviews(res.reviews || []);
        })
        .catch(() => {
          setReviews([]);
        })
        .finally(() => {
          setLoadingReviews(false);
        });
    }
  }, [isOpen, listing?.id]);

  if (!isOpen || !listing) return null;

  const averageRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + (r.rating || 5), 0) / reviews.length).toFixed(1)
    : null;

  // Inventory Capacity calculations
  const totalUnits = listing.totalUnits || 1;
  const availableUnits = listing.availableUnits !== undefined ? listing.availableUnits : (listing.isAvailable ? 1 : 0);
  const isAvailable = listing.isAvailable && availableUnits > 0;
  const rentedUnits = Math.max(0, totalUnits - availableUnits);
  const occupancyPercentage = Math.round((rentedUnits / totalUnits) * 100);

  // Retrieve or synthesize individual identical room units with their own distinct lease periods
  const getUnitsForListing = () => {
    if (Array.isArray(listing.units) && listing.units.length > 0) {
      return listing.units;
    }
    const total = listing.totalUnits || 1;
    const avail = listing.availableUnits !== undefined ? listing.availableUnits : (listing.isAvailable ? 1 : 0);
    const rentedCount = Math.max(0, total - avail);
    const list = [];
    for (let i = 0; i < total; i++) {
      const isRented = i < rentedCount;
      const isFiveMonthLease = i % 2 === 0;
      const rentedUntil = isRented ? (isFiveMonthLease ? '2027-02-28' : '2027-09-30') : null;
      list.push({
        unitId: `unit_${i + 1}`,
        unitNumber: `Room ${101 + i}`,
        floor: `${Math.floor(i / 4) + 1}st Floor`,
        status: isRented ? 'rented' : 'available',
        tenantName: isRented ? `Tenant #${i + 1}` : null,
        rentedFrom: '2026-10-01',
        rentedUntil,
        contractPeriod: isRented ? (isFiveMonthLease ? '5 Months (Winter Semester)' : '12 Months (Full Academic Year)') : 'Semester',
        availableFromNext: isRented ? (isFiveMonthLease ? '2027-03-01' : '2027-10-01') : (listing.availableFrom || 'Immediately')
      });
    }
    return list;
  };

  const unitsList = getUnitsForListing();

  // Generate 12-month Academic Availability Calendar starting from Oct 2026
  const calendarMonths = [
    { key: '2026-10', name: 'Oct 2026', semester: 'WS 26/27' },
    { key: '2026-11', name: 'Nov 2026', semester: 'WS 26/27' },
    { key: '2026-12', name: 'Dec 2026', semester: 'WS 26/27' },
    { key: '2027-01', name: 'Jan 2027', semester: 'WS 26/27' },
    { key: '2027-02', name: 'Feb 2027', semester: 'WS 26/27' },
    { key: '2027-03', name: 'Mar 2027', semester: 'SS 2027' },
    { key: '2027-04', name: 'Apr 2027', semester: 'SS 2027' },
    { key: '2027-05', name: 'May 2027', semester: 'SS 2027' },
    { key: '2027-06', name: 'Jun 2027', semester: 'SS 2027' },
    { key: '2027-07', name: 'Jul 2027', semester: 'Summer' },
    { key: '2027-08', name: 'Aug 2027', semester: 'Summer' },
    { key: '2027-09', name: 'Sep 2027', semester: 'Prep' }
  ];

  // Calculate free room capacity dynamically for each month based on individual room lease periods
  const getMonthUnitStats = (monthKey) => {
    let freeCount = 0;
    let rentedCount = 0;

    unitsList.forEach((u) => {
      if (u.status === 'rented') {
        const untilM = (u.rentedUntil || '2027-02-28').substring(0, 7);
        const fromM = (u.rentedFrom || '2026-10-01').substring(0, 7);
        if (monthKey >= fromM && monthKey <= untilM) {
          rentedCount++;
        } else {
          freeCount++;
        }
      } else {
        const availM = (u.availableFrom || listing.availableFrom || '2026-11-01').substring(0, 7);
        if (monthKey >= availM) {
          freeCount++;
        } else {
          rentedCount++;
        }
      }
    });

    return {
      total: unitsList.length,
      freeCount,
      rentedCount,
      isFullyRented: freeCount === 0
    };
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-dialog modal-dialog-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', flex: 1, minWidth: 0, paddingRight: '0.5rem' }}>
            {listing.verified && (
              <span className="badge badge-verified">
                <ShieldCheck size={14} />
                <span>Verified Dorm</span>
              </span>
            )}

            {/* Availability status with Date Period */}
            <span className={`badge ${isAvailable ? 'badge-verified' : 'badge-unavailable'}`} style={{ fontWeight: 700 }}>
              {isAvailable
                ? `Available from ${listing.availableFrom || 'Immediately'}`
                : `Rented until ${listing.rentedUntil || 'Spring 2027'}`}
            </span>

            {/* Room Capacity Badge */}
            {totalUnits > 1 && (
              <span
                className="badge"
                style={{
                  background: availableUnits > 0 ? 'var(--primary-100)' : '#fee2e2',
                  color: availableUnits > 0 ? 'var(--primary-800)' : '#b91c1c',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem'
                }}
              >
                <Building2 size={13} />
                <span>{availableUnits > 0 ? `${availableUnits} of ${totalUnits} free` : `0 of ${totalUnits} free`}</span>
              </span>
            )}

            {averageRating && (
              <span className="badge badge-verified" style={{ background: '#fef3c7', color: '#b45309' }}>
                <Star size={13} fill="#f59e0b" color="#f59e0b" />
                <span>{averageRating} ({reviews.length} reviews)</span>
              </span>
            )}
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ padding: 0, overflowY: 'auto', flex: '1 1 auto', minHeight: 0 }}>
          {/* Main Hero Photo */}
          <div className="modal-hero-wrap" style={{ position: 'relative', width: '100%', backgroundColor: '#e2e8f0' }}>
            <img
              src={listing.images?.[0] || 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80'}
              alt={listing.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div style={{
              position: 'absolute',
              bottom: '1rem',
              left: '1rem',
              background: 'rgba(15, 23, 42, 0.9)',
              color: 'white',
              padding: '0.45rem 0.85rem',
              borderRadius: 'var(--radius-md)',
              fontFamily: 'var(--font-heading)',
              fontSize: '1.15rem',
              fontWeight: '800'
            }}>
              €{listing.priceMonthly} <span style={{ fontSize: '0.8rem', fontWeight: '500' }}>/ month all-inclusive</span>
            </div>
          </div>

          <div style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
              <MapPin size={16} />
              <span>{listing.address}, {listing.district}, {listing.city}</span>
            </div>

            <h2 style={{ fontSize: '1.3rem', fontWeight: '800', marginBottom: '0.75rem', lineHeight: 1.3 }}>
              {listing.title}
            </h2>

            {/* University Distance Banner */}
            <div style={{
              background: 'var(--primary-50)',
              border: '1px solid var(--primary-100)',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              color: 'var(--primary-800)',
              fontWeight: '600',
              fontSize: '0.9rem',
              marginBottom: '1.25rem',
              flexWrap: 'wrap'
            }}>
              <GraduationCap size={20} color="var(--primary-600)" />
              <span>Campus Proximity: {listing.universityNearby}</span>
            </div>

            {/* Key Specs Grid */}
            <div className="modal-specs-grid" style={{
              marginBottom: '1.25rem',
              background: 'var(--secondary-50)',
              padding: '1rem',
              borderRadius: 'var(--radius-md)'
            }}>
              <div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>ROOM TYPE</span>
                <strong style={{ fontSize: '0.88rem' }}>{listing.roomType}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>FLOOR AREA</span>
                <strong style={{ fontSize: '0.88rem' }}>{listing.sizeSqm} m²</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>DEPOSIT</span>
                <strong style={{ fontSize: '0.88rem' }}>€{listing.deposit || listing.priceMonthly * 2}</strong>
              </div>
              <div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block' }}>CONTRACT TERM</span>
                <strong style={{ fontSize: '0.88rem' }}>{listing.contractPeriod || 'Semester'}</strong>
              </div>
            </div>

            {/* Description */}
            <div style={{ marginBottom: '1.25rem' }}>
              <h4 style={{ fontSize: '0.98rem', marginBottom: '0.4rem', fontWeight: 700 }}>Property Description</h4>
              <p style={{ color: 'var(--secondary-700)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                {listing.description}
              </p>
            </div>

            {/* Collapsible Section 1: Rental Availability Calendar */}
            <div className="collapsible-card">
              <button
                type="button"
                className={`collapsible-header ${isCalendarOpen ? 'is-open' : ''}`}
                onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                aria-expanded={isCalendarOpen}
              >
                <div className="collapsible-header-left">
                  <Calendar size={18} color="var(--primary-600)" />
                  <span>Rental Availability Calendar</span>
                </div>
                <div className="collapsible-header-right">
                  <span
                    className={`badge ${isAvailable ? 'badge-verified' : 'badge-unavailable'}`}
                    style={{ fontSize: '0.75rem', padding: '0.2rem 0.55rem' }}
                  >
                    {isAvailable ? `Free from ${listing.availableFrom || 'Now'}` : `Available from ${listing.rentedUntil || 'Spring 2027'}`}
                  </span>
                  {isCalendarOpen ? <ChevronUp size={18} color="var(--secondary-600)" /> : <ChevronDown size={18} color="var(--secondary-600)" />}
                </div>
              </button>

              {isCalendarOpen && (
                <div className="collapsible-content">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
                      Contract term: <strong>{listing.contractPeriod || 'Semester-based (6 Months)'}</strong>. Grayed-out months indicate periods where all units are leased.
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.72rem' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--secondary-600)' }}>
                        <span style={{ width: '9px', height: '9px', backgroundColor: '#e2e8f0', borderRadius: '2px', display: 'inline-block' }}></span>
                        <span>All Leased</span>
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--primary-700)', fontWeight: 600 }}>
                        <span style={{ width: '9px', height: '9px', backgroundColor: 'var(--primary-600)', borderRadius: '2px', display: 'inline-block' }}></span>
                        <span>Available</span>
                      </span>
                    </div>
                  </div>

                  {/* Month Grid */}
                  <div className="calendar-month-grid">
                    {calendarMonths.map((m) => {
                      const stats = getMonthUnitStats(m.key);
                      const isRented = stats.isFullyRented;
                      const isSelected = selectedCalendarMonth === m.name;

                      return (
                        <div
                          key={m.key}
                          onClick={() => !isRented && setSelectedCalendarMonth(m.name)}
                          className={`cal-month-cell ${isRented ? 'cal-month-rented' : 'cal-month-available'} ${isSelected ? 'cal-month-selected' : ''}`}
                          title={isRented ? `All ${stats.total} rooms leased during ${m.name}` : `${stats.freeCount} of ${stats.total} rooms available for move-in from ${m.name}`}
                        >
                          <div style={{ fontSize: '0.66rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.15rem' }}>
                            {m.semester}
                          </div>
                          <strong style={{ fontSize: '0.88rem', display: 'block' }}>
                            {m.name.split(' ')[0]}
                          </strong>
                          <span className="cal-status-tag" style={{ fontSize: '0.68rem', display: 'block', marginTop: '0.2rem', fontWeight: 700 }}>
                            {isRented ? 'All Leased' : `${stats.freeCount} Free`}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Selected Month info */}
                  {selectedCalendarMonth && (
                    <div style={{ marginTop: '0.75rem', padding: '0.6rem 0.85rem', background: 'var(--primary-50)', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem', color: 'var(--primary-800)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <CheckCircle2 size={15} color="var(--primary-600)" />
                      <span>Selected desired move-in date: <strong>{selectedCalendarMonth}</strong></span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Collapsible Section 2: Room Inventory & Individual Units */}
            {totalUnits > 1 && (
              <div className="collapsible-card">
                <button
                  type="button"
                  className={`collapsible-header ${isInventoryOpen ? 'is-open' : ''}`}
                  onClick={() => setIsInventoryOpen(!isInventoryOpen)}
                  aria-expanded={isInventoryOpen}
                >
                  <div className="collapsible-header-left">
                    <Building2 size={18} color="var(--primary-600)" />
                    <span>Dorm Room Inventory ({totalUnits} Identical Rooms)</span>
                  </div>
                  <div className="collapsible-header-right">
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: availableUnits > 0 ? 'var(--primary-700)' : 'var(--danger-600)',
                        background: availableUnits > 0 ? 'var(--primary-50)' : 'var(--danger-50)',
                        padding: '0.2rem 0.55rem',
                        borderRadius: 'var(--radius-full)'
                      }}
                    >
                      {availableUnits > 0 ? `${availableUnits} of ${totalUnits} vacant` : '100% occupied'}
                    </span>
                    {isInventoryOpen ? <ChevronUp size={18} color="var(--secondary-600)" /> : <ChevronDown size={18} color="var(--secondary-600)" />}
                  </div>
                </button>

                {isInventoryOpen && (
                  <div className="collapsible-content">
                    {/* Capacity Progress Bar */}
                    <div style={{ marginBottom: '1rem' }}>
                      <div style={{
                        width: '100%',
                        height: '8px',
                        backgroundColor: 'var(--secondary-200)',
                        borderRadius: '4px',
                        overflow: 'hidden',
                        display: 'flex'
                      }}>
                        <div style={{
                          width: `${occupancyPercentage}%`,
                          backgroundColor: occupancyPercentage === 100 ? '#ef4444' : 'var(--secondary-500)',
                          transition: 'width 0.3s ease'
                        }} title={`${rentedUnits} rented`} />
                        <div style={{
                          width: `${100 - occupancyPercentage}%`,
                          backgroundColor: 'var(--primary-600)',
                          transition: 'width 0.3s ease'
                        }} title={`${availableUnits} available`} />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                        <span>{rentedUnits} currently occupied</span>
                        <span style={{ fontWeight: 700, color: availableUnits > 0 ? 'var(--primary-700)' : 'inherit' }}>
                          {availableUnits > 0 ? `${availableUnits} rooms ready for move-in` : 'Fully booked'}
                        </span>
                      </div>
                    </div>

                    {/* List of distinct rooms */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', maxHeight: '220px', overflowY: 'auto', paddingRight: '0.2rem' }}>
                      {unitsList.map((unit) => {
                        const isUnitRented = unit.status === 'rented';
                        const isSelected = selectedUnit?.unitId === unit.unitId;

                        return (
                          <div
                            key={unit.unitId}
                            onClick={() => !isUnitRented && setSelectedUnit(unit)}
                            style={{
                              padding: '0.55rem 0.75rem',
                              borderRadius: 'var(--radius-md)',
                              border: isSelected
                                ? '2px solid var(--primary-600)'
                                : isUnitRented
                                ? '1px dashed #cbd5e1'
                                : '1px solid var(--primary-200)',
                              background: isSelected
                                ? '#dcfce7'
                                : isUnitRented
                                ? 'repeating-linear-gradient(-45deg, #f8fafc, #f8fafc 6px, #f1f5f9 6px, #f1f5f9 12px)'
                                : 'white',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              flexWrap: 'wrap',
                              gap: '0.4rem',
                              cursor: isUnitRented ? 'default' : 'pointer',
                              opacity: isUnitRented ? 0.75 : 1
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <div style={{
                                width: '7px',
                                height: '7px',
                                borderRadius: '50%',
                                backgroundColor: isUnitRented ? '#94a3b8' : '#22c55e'
                              }} />
                              <div>
                                <strong style={{ fontSize: '0.85rem', color: isUnitRented ? '#64748b' : 'inherit' }}>
                                  {unit.unitNumber}
                                </strong>
                                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginLeft: '0.35rem' }}>
                                  ({unit.floor || 'Standard'})
                                </span>
                              </div>
                            </div>

                            <div style={{ textAlign: 'right', fontSize: '0.75rem' }}>
                              {isUnitRented ? (
                                <div>
                                  <span style={{ color: '#64748b', fontWeight: 600 }}>
                                    Rented until {unit.rentedUntil || 'Spring 2027'}
                                  </span>
                                  <div style={{ fontSize: '0.66rem', color: 'var(--primary-700)', fontWeight: 600 }}>
                                    Next free: {unit.availableFromNext || 'Spring 2027'} ({unit.contractPeriod})
                                  </div>
                                </div>
                              ) : (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                  <span style={{ color: '#15803d', fontWeight: 700 }}>
                                    Vacant ({unit.availableFrom || 'Now'})
                                  </span>
                                  <button
                                    type="button"
                                    className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                                    style={{ padding: '0.15rem 0.5rem', fontSize: '0.7rem' }}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedUnit(unit);
                                    }}
                                  >
                                    {isSelected ? 'Selected' : 'Select'}
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}



            {/* Features */}
            {listing.features && listing.features.length > 0 && (
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>Amenities & Services</h4>
                <div className="detail-amenities-grid">
                  {listing.features.map((feat, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                      <Check size={16} color="var(--success-600)" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Landlord Card */}
            <div style={{
              background: 'white',
              border: '1px solid var(--border-color)',
              padding: '1rem',
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1.5rem',
              flexWrap: 'wrap',
              gap: '0.75rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <img
                  src={listing.landlordAvatar || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&q=80'}
                  alt={listing.landlordName}
                  style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <div>
                  <strong style={{ fontSize: '0.95rem', display: 'block' }}>{listing.landlordName}</strong>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    <ShieldCheck size={13} color="var(--color-sage)" />
                    <span>Commercial Student Housing Host</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Verified Tenant Reviews Section */}
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Star size={18} color="#f59e0b" fill="#f59e0b" />
                  <h4 style={{ fontSize: '1.05rem', margin: 0 }}>Verified Student Reviews ({reviews.length})</h4>
                </div>
              </div>

              {loadingReviews ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Loading reviews...</p>
              ) : reviews.length === 0 ? (
                <div style={{ background: 'var(--secondary-50)', padding: '1rem', borderRadius: 'var(--radius-md)', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  No verified tenant reviews for this dorm yet.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      style={{
                        background: 'var(--secondary-50)',
                        padding: '1rem',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--border-color)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <img
                            src={rev.studentAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                            alt={rev.studentName}
                            style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }}
                          />
                          <strong style={{ fontSize: '0.88rem' }}>{rev.studentName}</strong>
                          <span className="badge badge-verified" style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem' }}>
                            <ShieldCheck size={10} />
                            Verified Tenant
                          </span>
                        </div>

                        <div style={{ display: 'flex', gap: '2px' }}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              size={13}
                              fill={rev.rating >= s ? '#f59e0b' : 'none'}
                              color={rev.rating >= s ? '#f59e0b' : '#cbd5e1'}
                            />
                          ))}
                        </div>
                      </div>

                      <p style={{ fontSize: '0.88rem', color: 'var(--secondary-800)', margin: 0, fontStyle: 'italic' }}>
                        "{rev.comment}"
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="modal-footer" style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>

          {/* Chat with Landlord Button (Live Socket.io) */}
          {(!currentUser || currentUser.id !== listing.landlordId) && (
            <button
              id="btn-detail-chat-landlord"
              className="btn btn-secondary"
              onClick={() => {
                onClose();
                if (onOpenChat) {
                  onOpenChat({
                    landlordId: listing.landlordId,
                    landlordName: listing.landlord?.name || 'Landlord',
                    landlordAvatar: listing.landlord?.avatar,
                    listingId: listing.id,
                    listingTitle: listing.title
                  });
                }
              }}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}
              title="Chat directly with the landlord in real-time"
            >
              <MessageSquare size={16} color="var(--primary-600)" />
              <span>Chat with Landlord</span>
            </button>
          )}

          {isAvailable && (!currentUser || currentUser.role === 'student') && (
            <button
              id="btn-detail-apply"
              className="btn btn-primary"
              onClick={() => {
                onClose();
                onApply({
                  ...listing,
                  selectedUnitNumber: selectedUnit?.unitNumber || null,
                  selectedMonth: selectedCalendarMonth || null
                });
              }}
            >
              <Send size={16} />
              <span>{selectedUnit ? `Apply for ${selectedUnit.unitNumber}` : 'Apply for Room'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
