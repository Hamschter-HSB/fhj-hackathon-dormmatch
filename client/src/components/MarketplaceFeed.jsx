import React, { useState, useEffect } from 'react';
import {
  MapPin,
  CheckCircle,
  GraduationCap,
  SlidersHorizontal,
  PlusCircle,
  Eye,
  ShieldCheck,
  Edit,
  Trash2,
  Building,
  Building2,
  Zap,
  Send,
  Calendar,
  Users,
  Clock,
  X
} from 'lucide-react';
import { api } from '../services/api';

export function MarketplaceFeed({
  currentUser,
  searchQuery,
  onOpenCreateListing,
  onEditListing,
  onSelectListing,
  onApplyToListing,
  onShowToast
}) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [selectedCity, setSelectedCity] = useState('All');
  const [maxPrice, setMaxPrice] = useState(800);
  const [roomType, setRoomType] = useState('All');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [onlyMyListings, setOnlyMyListings] = useState(false);
  const [availabilityPeriod, setAvailabilityPeriod] = useState('All'); // 'All' | 'immediate' | 'winter' | 'summer'
  const [multiUnitOnly, setMultiUnitOnly] = useState(false);

  // Mobile Filter Sheet State
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  const cities = ['All', 'Vienna', 'Graz', 'Salzburg', 'Linz', 'Innsbruck'];
  const roomTypes = ['All', 'Single Studio Apartment', 'Shared Flat (WG)', 'Dorm Single Room'];

  // Calculate number of active filters
  const activeFilterCount =
    (selectedCity !== 'All' ? 1 : 0) +
    (roomType !== 'All' ? 1 : 0) +
    (verifiedOnly ? 1 : 0) +
    (availableOnly ? 1 : 0) +
    (onlyMyListings ? 1 : 0) +
    (availabilityPeriod !== 'All' ? 1 : 0) +
    (multiUnitOnly ? 1 : 0) +
    (maxPrice < 800 ? 1 : 0);

  const resetFilters = () => {
    setSelectedCity('All');
    setMaxPrice(800);
    setRoomType('All');
    setVerifiedOnly(false);
    setAvailableOnly(false);
    setOnlyMyListings(false);
    setAvailabilityPeriod('All');
    setMultiUnitOnly(false);
  };

  const fetchListings = async () => {
    setLoading(true);
    try {
      const filters = {
        city: selectedCity === 'All' ? '' : (selectedCity === 'Vienna' ? 'Wien' : selectedCity),
        maxPrice: maxPrice < 800 ? maxPrice : '',
        roomType: roomType === 'All' ? '' : (
          roomType === 'Single Studio Apartment' ? 'Einzelapartment' :
          roomType === 'Shared Flat (WG)' ? 'WG-Zimmer' : 'Einzelzimmer Wohnheim'
        ),
        verifiedOnly: verifiedOnly ? 'true' : '',
        availableOnly: availableOnly ? 'true' : '',
        search: searchQuery
      };

      if (onlyMyListings && currentUser) {
        filters.landlordId = currentUser.id;
      }

      const res = await api.listings.getAll(filters);
      let items = res.listings || [];

      // Apply client-side availability calendar period filter
      if (availabilityPeriod !== 'All') {
        items = items.filter((lst) => {
          const isFree = lst.isAvailable && (lst.availableUnits === undefined || lst.availableUnits > 0);
          if (availabilityPeriod === 'immediate') {
            return isFree && (!lst.availableFrom || lst.availableFrom <= '2026-11-01');
          }
          if (availabilityPeriod === 'winter') {
            return !lst.availableFrom || lst.availableFrom <= '2026-12-31';
          }
          if (availabilityPeriod === 'summer') {
            return (lst.availableFrom && lst.availableFrom >= '2027-02-01') || (lst.rentedUntil && lst.rentedUntil <= '2027-02-28');
          }
          return true;
        });
      }

      // Apply multi-unit capacity filter
      if (multiUnitOnly) {
        items = items.filter((lst) => (lst.totalUnits || 1) > 1);
      }

      setListings(items);
    } catch (err) {
      onShowToast(`Error loading listings: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [selectedCity, maxPrice, roomType, verifiedOnly, availableOnly, onlyMyListings, availabilityPeriod, multiUnitOnly, searchQuery]);

  // Landlord/Admin delete listing
  const handleDeleteListing = async (listing, e) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to remove listing "${listing.title}"?`)) {
      return;
    }
    try {
      await api.listings.delete(listing.id);
      onShowToast('Listing deleted successfully.', 'success');
      fetchListings();
    } catch (err) {
      onShowToast(`Error: ${err.message}`, 'error');
    }
  };

  // Shared Filter Controls (used in both desktop sidebar & mobile modal sheet)
  const renderFilterControls = (isMobile = false) => (
    <>
      {/* Landlord My Listings Filter */}
      {currentUser && currentUser.role === 'landlord' && (
        <div className="filter-group" style={{ background: 'var(--primary-50)', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
          <label className="checkbox-label" style={{ fontWeight: '700', color: 'var(--primary-800)' }}>
            <input
              id={isMobile ? 'm-filter-my-listings' : 'filter-my-listings'}
              type="checkbox"
              checked={onlyMyListings}
              onChange={(e) => setOnlyMyListings(e.target.checked)}
            />
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <Building2 size={16} color="var(--primary-700)" />
              <span>Show Only My Listings</span>
            </span>
          </label>
        </div>
      )}

      {/* Move-in / Calendar Period Filter */}
      <div className="filter-group">
        <label className="filter-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <Calendar size={14} color="var(--primary-600)" />
          <span>Move-In / Academic Term</span>
        </label>
        <select
          id={isMobile ? 'm-filter-period' : 'filter-period'}
          className="filter-select"
          value={availabilityPeriod}
          onChange={(e) => setAvailabilityPeriod(e.target.value)}
        >
          <option value="All">All Move-In Dates (Flexible)</option>
          <option value="immediate">Available Immediately (Vacant)</option>
          <option value="winter">Winter Semester 2026/27 (Oct - Feb)</option>
          <option value="summer">Summer Semester 2027 (from Mar 1)</option>
        </select>
      </div>

      {/* City Filter */}
      <div className="filter-group">
        <label className="filter-label">City in Austria</label>
        <div className="city-pill-list">
          {cities.map((city) => (
            <button
              key={city}
              type="button"
              className={`city-pill ${selectedCity === city ? 'active' : ''}`}
              onClick={() => setSelectedCity(city)}
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      {/* Price Slider */}
      <div className="filter-group">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <label className="filter-label">Max Rent (All-Inclusive)</label>
          <span className="range-val">{maxPrice >= 800 ? 'up to €800+' : `up to €${maxPrice}`}</span>
        </div>
        <input
          id={isMobile ? 'm-price-range-slider' : 'price-range-slider'}
          type="range"
          min="300"
          max="800"
          step="25"
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          style={{ width: '100%', accentColor: 'var(--primary-600)', cursor: 'pointer', height: '36px' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <span>€300</span>
          <span>€550</span>
          <span>€800+</span>
        </div>
      </div>

      {/* Room Type */}
      <div className="filter-group">
        <label className="filter-label">Housing Type</label>
        <select
          id={isMobile ? 'm-filter-room-type' : 'filter-room-type'}
          className="filter-select"
          value={roomType}
          onChange={(e) => setRoomType(e.target.value)}
        >
          {roomTypes.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      {/* Dorm Room Inventory Toggle */}
      <div className="filter-group" style={{ paddingTop: '0.5rem', borderTop: '1px solid var(--border-color)' }}>
        <label className="checkbox-label" style={{ marginBottom: '0.75rem' }}>
          <input
            id={isMobile ? 'm-filter-multiunit' : 'filter-multiunit'}
            type="checkbox"
            checked={multiUnitOnly}
            onChange={(e) => setMultiUnitOnly(e.target.checked)}
          />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <Users size={16} color="var(--primary-600)" />
            <span>Multiple Identical Rooms (Dorm Inventory)</span>
          </span>
        </label>

        <label className="checkbox-label" style={{ marginBottom: '0.75rem' }}>
          <input
            id={isMobile ? 'm-filter-verified' : 'filter-verified'}
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
          />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <ShieldCheck size={16} color="var(--primary-600)" />
            <span>Verified Dorms Only</span>
          </span>
        </label>

        <label className="checkbox-label">
          <input
            id={isMobile ? 'm-filter-available' : 'filter-available'}
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
          />
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <Zap size={16} color="#eab308" />
            <span>Available / Vacant Now Only</span>
          </span>
        </label>
      </div>
    </>
  );

  return (
    <div className="marketplace-container">
      {/* Desktop Filter Sidebar */}
      <aside className="marketplace-sidebar desktop-sidebar" aria-label="DormFinder Filters">
        <div style={{
          background: 'linear-gradient(135deg, rgba(208, 237, 191, 0.35), rgba(119, 155, 202, 0.15))',
          borderRadius: 'var(--radius-md)',
          padding: '0.85rem',
          marginBottom: '1rem',
          textAlign: 'center',
          border: '1px solid var(--border-color)'
        }}>
          <img
            src="/logo.png"
            alt="DormMatch – find your fit"
            style={{ maxHeight: '42px', maxWidth: '100%', objectFit: 'contain' }}
          />
          <p style={{ fontSize: '0.72rem', color: 'var(--secondary-700)', margin: '0.35rem 0 0 0', fontWeight: '500' }}>
            Verified Student Housing Portal
          </p>
        </div>

        <div className="sidebar-title">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <SlidersHorizontal size={18} color="var(--primary-600)" />
            <h2>Filters</h2>
            {activeFilterCount > 0 && (
              <span className="mobile-filter-badge">{activeFilterCount}</span>
            )}
          </div>
          <button
            className="btn btn-secondary btn-sm"
            style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
            onClick={resetFilters}
          >
            Reset
          </button>
        </div>

        {renderFilterControls(false)}

        {/* Landlord Call to Action */}
        {currentUser && currentUser.role === 'landlord' && (
          <div style={{
            marginTop: '1.5rem',
            padding: '1rem',
            background: 'var(--primary-50)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--primary-100)'
          }}>
            <p style={{ fontSize: '0.82rem', fontWeight: '700', color: 'var(--primary-800)', marginBottom: '0.5rem' }}>
              Have rooms to rent?
            </p>
            <button
              id="btn-sidebar-create-listing"
              className="btn btn-primary btn-sm"
              style={{ width: '100%' }}
              onClick={onOpenCreateListing}
            >
              <PlusCircle size={15} />
              <span>Post New Listing</span>
            </button>
          </div>
        )}
      </aside>

      {/* Main Listing Feed */}
      <main className="marketplace-feed" aria-label="Listing Feed">
        {/* Mobile Filter Action Bar (Visible only on mobile screens) */}
        <div className="mobile-filter-bar mobile-only">
          <div className="mobile-filter-controls-row">
            <button
              id="btn-mobile-filters"
              className={`mobile-filter-trigger-btn ${activeFilterCount > 0 ? 'active' : ''}`}
              onClick={() => setIsMobileFiltersOpen(true)}
              aria-label="Open filter menu"
            >
              <SlidersHorizontal size={17} />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="mobile-filter-badge">{activeFilterCount}</span>
              )}
            </button>

            {activeFilterCount > 0 && (
              <button
                className="btn btn-secondary btn-sm mobile-filter-reset-btn"
                onClick={resetFilters}
              >
                Reset ({activeFilterCount})
              </button>
            )}

            <div className="mobile-results-counter">
              <span>{listings.length} {listings.length === 1 ? 'room' : 'rooms'}</span>
            </div>
          </div>

          {/* Quick Swipeable City & Period Pills */}
          <div className="mobile-city-scroll-row">
            {cities.map((city) => (
              <button
                key={city}
                className={`mobile-city-pill ${selectedCity === city ? 'active' : ''}`}
                onClick={() => setSelectedCity(city)}
              >
                {city}
              </button>
            ))}
          </div>
        </div>

        {/* Feed Header */}
        <div className="feed-header">
          <div>
            <h2>
              {onlyMyListings ? 'My Published Dorm Listings' : 'Current Student Dorms & Rooms'}
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              {listings.length} {listings.length === 1 ? 'listing' : 'listings'} found in Austria
            </p>
          </div>

          {currentUser?.role === 'landlord' && (
            <button
              id="btn-feed-create-listing"
              className="btn btn-primary desktop-only"
              onClick={onOpenCreateListing}
            >
              <PlusCircle size={18} />
              <span>Post New Listing</span>
            </button>
          )}
        </div>

        {/* Quick Academic Term & Availability Filter Row ("Ganz oben") */}
        <div className="top-term-selector-row" aria-label="Quick Semester Filter">
          <button
            type="button"
            className={`top-term-pill ${availabilityPeriod === 'All' && !multiUnitOnly ? 'active' : ''}`}
            onClick={() => {
              setAvailabilityPeriod('All');
              setMultiUnitOnly(false);
            }}
          >
            All Dates
          </button>
          <button
            type="button"
            className={`top-term-pill ${availabilityPeriod === 'immediate' ? 'active' : ''}`}
            onClick={() => setAvailabilityPeriod(availabilityPeriod === 'immediate' ? 'All' : 'immediate')}
          >
            <Zap size={14} color={availabilityPeriod === 'immediate' ? 'white' : '#eab308'} />
            Available Now (Vacant)
          </button>
          <button
            type="button"
            className={`top-term-pill ${availabilityPeriod === 'winter' ? 'active' : ''}`}
            onClick={() => setAvailabilityPeriod(availabilityPeriod === 'winter' ? 'All' : 'winter')}
          >
            <Calendar size={14} />
            Winter Semester 26/27
          </button>
          <button
            type="button"
            className={`top-term-pill ${availabilityPeriod === 'summer' ? 'active' : ''}`}
            onClick={() => setAvailabilityPeriod(availabilityPeriod === 'summer' ? 'All' : 'summer')}
          >
            <Calendar size={14} />
            Summer Semester 2027 (from Mar 1)
          </button>
          <button
            type="button"
            className={`top-term-pill ${multiUnitOnly ? 'active' : ''}`}
            onClick={() => setMultiUnitOnly(!multiUnitOnly)}
          >
            <Building2 size={14} />
            Dorm Inventory (Multi-Room)
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
            Loading dorm listings...
          </div>
        ) : listings.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '3rem 1.5rem',
            background: 'white',
            borderRadius: 'var(--radius-lg)',
            border: '1px dashed var(--border-color)',
            margin: '0.5rem 0'
          }}>
            <p style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.5rem' }}>
              No matching listings found
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
              {onlyMyListings ? "You haven't posted any listings yet." : 'Try adjusting your filters or date period keywords.'}
            </p>
            {onlyMyListings ? (
              <button className="btn btn-primary" onClick={onOpenCreateListing} style={{ width: '100%', maxWidth: '280px', margin: '0 auto' }}>
                <PlusCircle size={16} />
                <span>Create Your First Listing</span>
              </button>
            ) : (
              <button
                className="btn btn-secondary"
                onClick={resetFilters}
                style={{ width: '100%', maxWidth: '200px', margin: '0 auto' }}
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="feed-grid">
            {listings.map((listing) => {
              const canEditOrDelete = currentUser && (
                currentUser.role === 'admin' ||
                (currentUser.role === 'landlord' && listing.landlordId === currentUser.id)
              );

              const totalUnits = listing.totalUnits || 1;
              const availableUnits = listing.availableUnits !== undefined ? listing.availableUnits : (listing.isAvailable ? 1 : 0);
              const isFree = listing.isAvailable && availableUnits > 0;

              return (
                <article
                  key={listing.id}
                  id={`listing-card-${listing.id}`}
                  className="listing-card"
                  style={{ opacity: isFree ? 1 : 0.8 }}
                >
                  {/* Image Container with Price Badge */}
                  <div className="card-img-wrap" onClick={() => onSelectListing(listing)} style={{ cursor: 'pointer' }}>
                    <img
                      src={listing.images?.[0] || 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80'}
                      alt={listing.title}
                      className="card-img"
                      loading="lazy"
                    />
                    <div className="card-price-tag">
                      €{listing.priceMonthly} <span style={{ fontSize: '0.75rem', fontWeight: '500' }}>/ month</span>
                    </div>

                    {listing.verified && (
                      <div className="card-badge-top">
                        <span className="badge badge-verified">
                          <ShieldCheck size={12} />
                          <span>Verified</span>
                        </span>
                      </div>
                    )}

                    {/* Dynamic Availability Period Badge on top right */}
                    <div className="card-status-overlay">
                      <span
                        className={`badge ${isFree ? 'badge-verified' : 'badge-unavailable'}`}
                        style={{
                          fontWeight: 700,
                          backgroundColor: isFree ? '#15803d' : '#475569',
                          color: 'white',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
                        }}
                      >
                        {isFree
                          ? `Free from ${listing.availableFrom || 'Now'}`
                          : `Available from ${listing.rentedUntil || 'Spring 2027'}`}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="card-body">
                    <div className="card-location">
                      <MapPin size={14} />
                      <span>{listing.city} • {listing.district}</span>
                    </div>

                    <h3
                      className="card-title"
                      title={listing.title}
                      onClick={() => onSelectListing(listing)}
                      style={{ cursor: 'pointer' }}
                    >
                      {listing.title}
                    </h3>

                    <div className="card-uni-dist">
                      <GraduationCap size={14} />
                      <span>{listing.universityNearby}</span>
                    </div>

                    <div className="card-meta-chips" style={{ marginBottom: '0.75rem' }}>
                      <span className="card-chip">{listing.roomType}</span>
                      <span className="card-chip">{listing.sizeSqm} m²</span>
                      <span className="card-chip">{listing.contractPeriod || 'Semester'}</span>
                    </div>

                    {/* Footer with Landlord info & Action buttons */}
                    <div className="card-footer">
                      <div className="card-landlord-preview">
                        <img
                          src={listing.landlordAvatar || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&q=80'}
                          alt={listing.landlordName}
                          className="card-landlord-avatar"
                        />
                        <span className="card-landlord-name" title={listing.landlordName}>
                          {listing.landlordName}
                        </span>
                      </div>

                      <div className="card-action-btns">
                        <button
                          id={`btn-view-${listing.id}`}
                          className="btn btn-secondary btn-sm"
                          onClick={() => onSelectListing(listing)}
                          title="View details"
                          style={{ padding: '0.45rem', minWidth: '36px', justifyContent: 'center' }}
                        >
                          <Eye size={16} />
                        </button>

                        {/* Edit & Delete for Landlord Owner or Admin */}
                        {canEditOrDelete && (
                          <>
                            <button
                              id={`btn-edit-${listing.id}`}
                              className="btn btn-secondary btn-sm"
                              style={{ padding: '0.35rem 0.5rem' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                onEditListing(listing);
                              }}
                              title="Edit listing"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              id={`btn-delete-${listing.id}`}
                              className="btn btn-danger-outline btn-sm"
                              style={{ padding: '0.35rem 0.5rem' }}
                              onClick={(e) => handleDeleteListing(listing, e)}
                              title="Delete listing"
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}

                        {/* Apply button for students when free */}
                        {isFree && (!currentUser || currentUser.role === 'student') && (
                          <button
                            id={`btn-apply-${listing.id}`}
                            className="btn btn-primary btn-sm"
                            onClick={() => onApplyToListing(listing)}
                          >
                            <Send size={13} />
                            <span>Apply</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Dedicated Mobile Filter Modal Bottom Sheet */}
      {isMobileFiltersOpen && (
        <div className="mobile-filter-modal-overlay" onClick={() => setIsMobileFiltersOpen(false)}>
          <div
            className="mobile-filter-modal-dialog"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            {/* Sheet Handle */}
            <div className="sheet-drag-handle" />

            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <SlidersHorizontal size={18} color="var(--primary-600)" />
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Filter DormFinder</h3>
                {activeFilterCount > 0 && (
                  <span className="mobile-filter-badge">{activeFilterCount}</span>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {activeFilterCount > 0 && (
                  <button className="btn btn-secondary btn-sm" onClick={resetFilters}>
                    Reset
                  </button>
                )}
                <button
                  className="modal-close-btn"
                  onClick={() => setIsMobileFiltersOpen(false)}
                  aria-label="Close filters"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="modal-body" style={{ padding: '1.25rem', overflowY: 'auto' }}>
              {renderFilterControls(true)}
            </div>

            <div className="modal-footer" style={{ background: 'white', borderTop: '1px solid var(--border-color)', padding: '0.85rem 1.25rem' }}>
              <button
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.85rem', fontSize: '1rem', justifyContent: 'center' }}
                onClick={() => setIsMobileFiltersOpen(false)}
              >
                Show {listings.length} {listings.length === 1 ? 'Accommodation' : 'Accommodations'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
