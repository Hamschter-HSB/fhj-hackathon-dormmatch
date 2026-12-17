import React, { useState } from 'react';
import { X, Star, Send, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';

export function ReviewModal({ isOpen, onClose, application, onReviewSubmitted, onShowToast }) {
  const [rating, setRating] = useState(5);
  const [cleanliness, setCleanliness] = useState(5);
  const [locationRating, setLocationRating] = useState(5);
  const [landlordRating, setLandlordRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !application) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.reviews.create({
        listingId: application.listingId,
        studentId: application.studentId,
        rating,
        cleanliness,
        locationRating,
        landlordRating,
        comment
      });

      onShowToast('Your verified tenant review has been published!', 'success');
      if (onReviewSubmitted) onReviewSubmitted();
      onClose();
    } catch (err) {
      onShowToast(`Error submitting review: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-sage)', fontSize: '0.8rem', fontWeight: '700' }}>
              <ShieldCheck size={16} />
              <span>Verified Tenant Review</span>
            </div>
            <h3 style={{ fontSize: '1.2rem', marginTop: '0.2rem' }}>Rate Your Accommodation</h3>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto', minHeight: 0, overflow: 'hidden' }}>
          <div className="modal-body" style={{ overflowY: 'auto', flex: '1 1 auto', minHeight: 0 }}>
            <div style={{
              background: 'var(--secondary-100)',
              padding: '0.85rem',
              borderRadius: 'var(--radius-md)',
              marginBottom: '1.25rem'
            }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>ACCEPTED FOR:</span>
              <strong style={{ fontSize: '0.95rem' }}>{application.listingTitle}</strong>
            </div>

            {/* Overall Rating */}
            <div className="form-group" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <label className="form-label" style={{ fontSize: '0.9rem' }}>Overall Satisfaction</label>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '0.4rem' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '0.25rem',
                      transform: rating >= star ? 'scale(1.15)' : 'scale(1)',
                      transition: 'transform 0.15s ease'
                    }}
                  >
                    <Star
                      size={28}
                      fill={rating >= star ? '#f59e0b' : 'none'}
                      color={rating >= star ? '#f59e0b' : 'var(--secondary-400)'}
                    />
                  </button>
                ))}
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--color-sage)', marginTop: '0.3rem', display: 'block' }}>
                {rating === 5 ? 'Exceptional' : rating === 4 ? 'Very Good' : rating === 3 ? 'Average' : 'Needs Improvement'}
              </span>
            </div>

            {/* Sub-ratings */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div style={{ background: 'var(--primary-50)', padding: '0.6rem', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                <span style={{ fontSize: '0.72rem', display: 'block', fontWeight: '700' }}>Cleanliness</span>
                <select
                  className="form-select"
                  value={cleanliness}
                  onChange={(e) => setCleanliness(Number(e.target.value))}
                  style={{ marginTop: '0.3rem', padding: '0.3rem' }}
                >
                  <option value={5}>5 / 5 - Excellent</option>
                  <option value={4}>4 / 5 - Good</option>
                  <option value={3}>3 / 5 - Fair</option>
                  <option value={2}>2 / 5 - Poor</option>
                </select>
              </div>

              <div style={{ background: 'var(--accent-50)', padding: '0.6rem', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                <span style={{ fontSize: '0.72rem', display: 'block', fontWeight: '700' }}>Location / Transit</span>
                <select
                  className="form-select"
                  value={locationRating}
                  onChange={(e) => setLocationRating(Number(e.target.value))}
                  style={{ marginTop: '0.3rem', padding: '0.3rem' }}
                >
                  <option value={5}>5 / 5 - Excellent</option>
                  <option value={4}>4 / 5 - Good</option>
                  <option value={3}>3 / 5 - Fair</option>
                  <option value={2}>2 / 5 - Poor</option>
                </select>
              </div>

              <div style={{ background: 'var(--secondary-100)', padding: '0.6rem', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                <span style={{ fontSize: '0.72rem', display: 'block', fontWeight: '700' }}>Landlord</span>
                <select
                  className="form-select"
                  value={landlordRating}
                  onChange={(e) => setLandlordRating(Number(e.target.value))}
                  style={{ marginTop: '0.3rem', padding: '0.3rem' }}
                >
                  <option value={5}>5 / 5 - Excellent</option>
                  <option value={4}>4 / 5 - Good</option>
                  <option value={3}>3 / 5 - Fair</option>
                  <option value={2}>2 / 5 - Poor</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Review & Advice for Future Students *</label>
              <textarea
                rows="4"
                required
                className="form-textarea"
                placeholder="How was your living experience? Was the internet fast, neighborhood quiet, landlord responsive?"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Send size={16} />
              <span>{loading ? 'Submitting...' : 'Post Verified Review'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
