const { Review, Application, Listing, User } = require('../models');

/**
 * ReviewService (OOP)
 * Business logic for student accommodation reviews.
 */
class ReviewService {
  async getReviewsForListing(listingId) {
    return await Review.findAll({
      where: { listingId },
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'name', 'avatar', 'university']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
  }

  async createReview({ listingId, rating, comment, cleanliness, locationRating, landlordRating }, studentId) {
    if (!listingId || !rating || !comment) {
      throw new Error('Listing ID, rating, and review comment are required.');
    }

    // Verify the student had an accepted application for this listing
    const application = await Application.findOne({
      where: {
        listingId,
        studentId,
        status: 'accepted'
      }
    });

    if (!application) {
      throw new Error('Only tenants who have been officially accepted for this accommodation can submit a verified review.');
    }

    // Check if student already reviewed this listing
    const existing = await Review.findOne({
      where: { listingId, studentId }
    });

    if (existing) {
      existing.rating = Number(rating);
      existing.comment = comment;
      existing.cleanliness = Number(cleanliness) || 5;
      existing.locationRating = Number(locationRating) || 5;
      existing.landlordRating = Number(landlordRating) || 5;
      await existing.save();
      return existing;
    }

    const review = await Review.create({
      listingId,
      studentId,
      rating: Number(rating),
      comment,
      cleanliness: Number(cleanliness) || 5,
      locationRating: Number(locationRating) || 5,
      landlordRating: Number(landlordRating) || 5
    });

    // Update listing rating average
    const allListingReviews = await Review.findAll({ where: { listingId } });
    if (allListingReviews.length > 0) {
      const avg = allListingReviews.reduce((sum, r) => sum + r.rating, 0) / allListingReviews.length;
      const listing = await Listing.findByPk(listingId);
      if (listing) {
        // Update landlord rating too
        const landlord = await User.findByPk(listing.landlordId);
        if (landlord) {
          landlord.rating = Number(avg.toFixed(1));
          await landlord.save();
        }
      }
    }

    return review;
  }

  async getAllReviews() {
    return await Review.findAll({
      include: [
        { model: User, as: 'student', attributes: ['id', 'name', 'email'] },
        { model: Listing, as: 'listing', attributes: ['id', 'title', 'city'] }
      ],
      order: [['createdAt', 'DESC']]
    });
  }

  async deleteReview(id) {
    const review = await Review.findByPk(id);
    if (!review) throw new Error('Review not found.');
    await review.destroy();
    return true;
  }
}

module.exports = new ReviewService();
