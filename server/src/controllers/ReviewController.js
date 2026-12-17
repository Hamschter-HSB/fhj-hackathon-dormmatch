const reviewService = require('../services/ReviewService');

/**
 * ReviewController (OOP)
 */
class ReviewController {
  constructor(service = reviewService) {
    this.reviewService = service;
  }

  formatReview(r) {
    if (!r) return null;
    const plain = typeof r.toJSON === 'function' ? r.toJSON() : r;
    return {
      ...plain,
      studentName: plain.student?.name || plain.studentName || 'Verified Student',
      studentAvatar: plain.student?.avatar || plain.studentAvatar || '',
      studentUniversity: plain.student?.university || plain.studentUniversity || 'Student'
    };
  }

  getByListing = async (req, res) => {
    try {
      const reviews = await this.reviewService.getReviewsForListing(req.params.listingId);
      const formatted = reviews.map((r) => this.formatReview(r));
      return res.json({ success: true, count: formatted.length, reviews: formatted });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  };

  create = async (req, res) => {
    try {
      const studentId = req.user ? req.user.id : req.body.studentId;
      const review = await this.reviewService.createReview(req.body, studentId);
      return res.status(201).json({
        success: true,
        message: 'Review submitted successfully!',
        review: this.formatReview(review)
      });
    } catch (error) {
      return res.status(400).json({ success: false, message: error.message });
    }
  };

  getAll = async (req, res) => {
    try {
      const reviews = await this.reviewService.getAllReviews();
      const formatted = reviews.map((r) => this.formatReview(r));
      return res.json({ success: true, count: formatted.length, reviews: formatted });
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  };

  delete = async (req, res) => {
    try {
      await this.reviewService.deleteReview(req.params.id);
      return res.json({ success: true, message: 'Review deleted successfully.' });
    } catch (error) {
      return res.status(404).json({ success: false, message: error.message });
    }
  };
}

module.exports = new ReviewController();
