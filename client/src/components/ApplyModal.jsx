import React, { useState } from 'react';
import { Send, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { api } from '../services/api';

export function ApplyModal({ isOpen, onClose, listing, currentUser, onApplicationSuccess, onOpenAuth, onShowToast }) {
  const [message, setMessage] = useState('Hello! I am very interested in this room and would like to accept the offer. Enrollment certificate and proof of financing are ready to provide.');
  const [moveInDate, setMoveInDate] = useState(listing?.availableFrom || '2026-11-01');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !listing) return null;

  if (!currentUser) {
    return (
      <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
        <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h3>Login Required</h3>
            <button className="modal-close-btn" onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>
          </div>
          <div className="modal-body" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
            <p style={{ marginBottom: '1.5rem', color: 'var(--secondary-700)' }}>
              To accept this housing offer or send an inquiry, please log in as a student first.
            </p>
            <button
              className="btn btn-primary btn-lg"
              onClick={() => {
                onClose();
                onOpenAuth('student');
              }}
            >
              Log in as Student Now
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await api.applications.create({
        listingId: listing.id,
        studentId: currentUser.id,
        message,
        moveInDate
      });
      onShowToast('Your inquiry and offer acceptance were successfully sent to the landlord!', 'success');
      onApplicationSuccess(res.application);
      onClose();
    } catch (err) {
      onShowToast(`Error sending application: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>Accept Offer & Send Inquiry</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Direct application to {listing.landlordName}
            </p>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto', minHeight: 0, overflow: 'hidden' }}>
          <div className="modal-body" style={{ overflowY: 'auto', flex: '1 1 auto', minHeight: 0 }}>
            <div style={{
              background: 'var(--secondary-50)',
              padding: '0.85rem',
              borderRadius: 'var(--radius-md)',
              marginBottom: '1rem',
              border: '1px solid var(--border-color)',
              display: 'flex',
              gap: '0.75rem',
              alignItems: 'center'
            }}>
              <img
                src={listing.images?.[0]}
                alt={listing.title}
                style={{ width: '60px', height: '60px', borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
              />
              <div>
                <strong style={{ fontSize: '0.9rem', display: 'block' }}>{listing.title}</strong>
                <span style={{ fontSize: '0.82rem', color: 'var(--primary-700)', fontWeight: '700' }}>
                  €{listing.priceMonthly} / month
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}> • {listing.city}</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Applicant</label>
              <input
                type="text"
                disabled
                className="form-input"
                value={`${currentUser.name} (${currentUser.university || 'Student'})`}
                style={{ background: 'var(--secondary-100)', color: 'var(--secondary-700)' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Desired Move-in Date *</label>
              <input
                type="date"
                required
                className="form-input"
                value={moveInDate}
                onChange={(e) => setMoveInDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Message to Landlord / Housing Foundation</label>
              <textarea
                rows="4"
                required
                className="form-textarea"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Send size={16} />
              <span>{loading ? 'Submitting...' : 'Send Offer Acceptance'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
