import React, { useState, useEffect } from 'react';
import { X, Building2, Euro, MapPin, Sparkles, Check, Calendar, Users } from 'lucide-react';
import { api } from '../services/api';

const SAMPLE_IMAGES = [
  { label: 'Modern Studio', url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80' },
  { label: 'Bright Shared Room', url: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80' },
  { label: 'Dorm Single Room', url: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=800&q=80' },
  { label: 'Studio with View', url: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80' }
];

export function CreateListingModal({
  isOpen,
  onClose,
  currentUser,
  initialListing = null,
  onListingCreated,
  onShowToast
}) {
  const isEdit = Boolean(initialListing);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [city, setCity] = useState('Vienna');
  const [district, setDistrict] = useState('1090 Alsergrund');
  const [address, setAddress] = useState('Spitalgasse 14');
  const [universityNearby, setUniversityNearby] = useState('Uni Vienna Campus Old AKH (5 min.)');
  const [priceMonthly, setPriceMonthly] = useState(480);
  const [deposit, setDeposit] = useState(960);
  const [roomType, setRoomType] = useState('Single Studio Apartment');
  const [sizeSqm, setSizeSqm] = useState(21);
  const [availableFrom, setAvailableFrom] = useState('2026-11-01');
  const [rentedUntil, setRentedUntil] = useState('2027-02-28');
  const [contractPeriod, setContractPeriod] = useState('Semester (6 Months)');
  const [totalUnits, setTotalUnits] = useState(1);
  const [availableUnits, setAvailableUnits] = useState(1);
  const [selectedImage, setSelectedImage] = useState(SAMPLE_IMAGES[0].url);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialListing) {
      setTitle(initialListing.title || '');
      setDescription(initialListing.description || '');
      setCity(initialListing.city === 'Wien' ? 'Vienna' : (initialListing.city || 'Vienna'));
      setDistrict(initialListing.district || '');
      setAddress(initialListing.address || '');
      setUniversityNearby(initialListing.universityNearby || '');
      setPriceMonthly(initialListing.priceMonthly || 480);
      setDeposit(initialListing.deposit || 960);
      setRoomType(
        initialListing.roomType === 'Einzelapartment' ? 'Single Studio Apartment' :
        initialListing.roomType === 'WG-Zimmer' ? 'Shared Flat (WG)' : 'Dorm Single Room'
      );
      setSizeSqm(initialListing.sizeSqm || 20);
      setAvailableFrom(initialListing.availableFrom || '2026-11-01');
      setRentedUntil(initialListing.rentedUntil || '2027-02-28');
      setContractPeriod(initialListing.contractPeriod || 'Semester (6 Months)');
      setTotalUnits(initialListing.totalUnits || 1);
      setAvailableUnits(initialListing.availableUnits !== undefined ? initialListing.availableUnits : 1);
      if (initialListing.images && initialListing.images.length > 0) {
        setSelectedImage(initialListing.images[0]);
      }
    } else {
      setTitle('');
      setDescription('');
      setCity('Vienna');
      setDistrict('1090 Alsergrund');
      setAddress('Spitalgasse 14');
      setUniversityNearby('Uni Vienna Campus Old AKH (5 min.)');
      setPriceMonthly(480);
      setDeposit(960);
      setRoomType('Single Studio Apartment');
      setSizeSqm(21);
      setAvailableFrom('2026-11-01');
      setRentedUntil('2027-02-28');
      setContractPeriod('Semester (6 Months)');
      setTotalUnits(1);
      setAvailableUnits(1);
      setSelectedImage(SAMPLE_IMAGES[0].url);
    }
  }, [initialListing, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const parsedTotal = Math.max(1, parseInt(totalUnits, 10) || 1);
      const parsedAvailable = Math.max(0, Math.min(parsedTotal, parseInt(availableUnits, 10) || 0));

      const payload = {
        title,
        description,
        city: city === 'Vienna' ? 'Wien' : city,
        district,
        address,
        universityNearby,
        priceMonthly: Number(priceMonthly),
        deposit: Number(deposit),
        roomType: roomType === 'Single Studio Apartment' ? 'Einzelapartment' :
                  roomType === 'Shared Flat (WG)' ? 'WG-Zimmer' : 'Einzelzimmer Wohnheim',
        sizeSqm: Number(sizeSqm),
        availableFrom,
        rentedUntil,
        contractPeriod,
        totalUnits: parsedTotal,
        availableUnits: parsedAvailable,
        isAvailable: parsedAvailable > 0,
        units: initialListing?.units && initialListing.units.length === parsedTotal
          ? initialListing.units
          : Array.from({ length: parsedTotal }, (_, i) => {
              const isRented = i < (parsedTotal - parsedAvailable);
              return {
                unitId: `unit_${Date.now()}_${i + 1}`,
                unitNumber: `Room ${101 + i}`,
                floor: `${Math.floor(i / 4) + 1}st Floor`,
                status: isRented ? 'rented' : 'available',
                rentedUntil: isRented ? rentedUntil : null,
                contractPeriod: isRented ? (i % 2 === 0 ? '5 Months (Winter Semester)' : '12 Months Academic Year') : contractPeriod,
                availableFrom: isRented ? null : availableFrom,
                availableFromNext: isRented ? '2027-03-01' : (availableFrom || 'Immediately')
              };
            }),
        images: [selectedImage],
        landlordId: initialListing ? initialListing.landlordId : (currentUser?.id || 'user_landlord_1'),
        landlordName: initialListing ? initialListing.landlordName : (currentUser?.name || 'Landlord'),
        landlordAvatar: initialListing ? initialListing.landlordAvatar : (currentUser?.avatar || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=250&q=80')
      };

      if (isEdit) {
        const res = await api.listings.update(initialListing.id, payload);
        onShowToast('Listing successfully updated!', 'success');
        if (onListingCreated) onListingCreated(res.listing);
      } else {
        const res = await api.listings.create(payload);
        onShowToast('New listing successfully published to DormFinder!', 'success');
        if (onListingCreated) onListingCreated(res.listing);
      }
      onClose();
    } catch (err) {
      onShowToast(`Error saving listing: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-dialog modal-dialog-md" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>{isEdit ? 'Edit Dorm Listing' : 'Post New Dorm Listing'}</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {isEdit ? 'Update details, room capacity, and rental calendar' : 'Create a student housing listing with multiple room units'}
            </p>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto', minHeight: 0, overflow: 'hidden' }}>
          <div className="modal-body" style={{ overflowY: 'auto', flex: '1 1 auto', minHeight: 0 }}>
            <div className="form-group">
              <label className="form-label">Listing Title *</label>
              <input
                type="text"
                required
                className="form-input"
                placeholder="e.g. Modern Studio next to WU Vienna Campus"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            {/* Inventory / Multiple Identical Rooms in Dorm */}
            <div style={{ background: 'var(--primary-50)', padding: '0.85rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', border: '1px solid var(--primary-100)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--primary-800)', fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                <Users size={16} />
                <span>Room Capacity & Dorm Inventory</span>
              </div>
              <div className="form-grid-2col">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Total Identical Rooms in Building *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="500"
                    className="form-input"
                    value={totalUnits}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10) || 1;
                      setTotalUnits(val);
                      if (availableUnits > val) setAvailableUnits(val);
                    }}
                    placeholder="e.g. 10 (Student Dormitory Category)"
                  />
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Single room offer representing multiple units</span>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Available / Vacant Rooms *</label>
                  <input
                    type="number"
                    required
                    min="0"
                    max={totalUnits}
                    className="form-input"
                    value={availableUnits}
                    onChange={(e) => setAvailableUnits(parseInt(e.target.value, 10) || 0)}
                    placeholder="e.g. 3 (Currently free)"
                  />
                  <span style={{ fontSize: '0.72rem', color: availableUnits > 0 ? 'var(--success-600)' : 'var(--danger-600)' }}>
                    {availableUnits > 0 ? `${availableUnits} of ${totalUnits} rooms currently available` : 'Currently fully occupied (0 left)'}
                  </span>
                </div>
              </div>
            </div>

            <div className="form-grid-2col">
              <div className="form-group">
                <label className="form-label">City in Austria *</label>
                <select className="form-select" value={city} onChange={(e) => setCity(e.target.value)}>
                  <option value="Vienna">Vienna</option>
                  <option value="Graz">Graz</option>
                  <option value="Salzburg">Salzburg</option>
                  <option value="Linz">Linz</option>
                  <option value="Innsbruck">Innsbruck</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">District / Neighborhood</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. 1020 Leopoldstadt"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                />
              </div>
            </div>

            <div className="form-grid-2col">
              <div className="form-group">
                <label className="form-label">Monthly Rent (€ All-Inclusive) *</label>
                <input
                  type="number"
                  required
                  min="100"
                  max="2000"
                  className="form-input"
                  value={priceMonthly}
                  onChange={(e) => setPriceMonthly(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Security Deposit (€)</label>
                <input
                  type="number"
                  className="form-input"
                  value={deposit}
                  onChange={(e) => setDeposit(e.target.value)}
                />
              </div>
            </div>

            <div className="form-grid-2col">
              <div className="form-group">
                <label className="form-label">Housing Type</label>
                <select className="form-select" value={roomType} onChange={(e) => setRoomType(e.target.value)}>
                  <option value="Single Studio Apartment">Single Studio Apartment</option>
                  <option value="Shared Flat (WG)">Shared Flat (WG)</option>
                  <option value="Dorm Single Room">Dorm Single Room</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Size (m²)</label>
                <input
                  type="number"
                  className="form-input"
                  value={sizeSqm}
                  onChange={(e) => setSizeSqm(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Proximity to University / Campus</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. WU Vienna (3 min.), Main Uni (10 min. tram)"
                value={universityNearby}
                onChange={(e) => setUniversityNearby(e.target.value)}
              />
            </div>

            {/* Rental Period & Contract Calendar */}
            <div className="form-grid-2col">
              <div className="form-group">
                <label className="form-label">Available From (Move-in Date)</label>
                <input
                  type="date"
                  className="form-input"
                  value={availableFrom}
                  onChange={(e) => setAvailableFrom(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Currently Rented / Occupied Until</label>
                <input
                  type="date"
                  className="form-input"
                  value={rentedUntil}
                  onChange={(e) => setRentedUntil(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Contract Term</label>
              <select className="form-select" value={contractPeriod} onChange={(e) => setContractPeriod(e.target.value)}>
                <option value="Semester (6 Months)">Semester-based (5-6 Months, e.g. Oct–Feb / Mar–Jun)</option>
                <option value="12 Months Academic Year">12 Months (Full Academic Year)</option>
                <option value="Flexible / Monthly">Flexible Monthly Termination</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Choose Cover Image</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', marginBottom: '0.5rem' }}>
                {SAMPLE_IMAGES.map((img, idx) => (
                  <div
                    key={idx}
                    onClick={() => setSelectedImage(img.url)}
                    style={{
                      cursor: 'pointer',
                      borderRadius: 'var(--radius-sm)',
                      overflow: 'hidden',
                      border: selectedImage === img.url ? '2px solid var(--primary-600)' : '1px solid var(--border-color)',
                      position: 'relative',
                      height: '60px'
                    }}
                  >
                    <img src={img.url} alt={img.label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="form-textarea"
                rows="3"
                placeholder="Describe facilities, community amenities, quiet hours, etc."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : (isEdit ? 'Save Changes' : 'Publish Listing')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
