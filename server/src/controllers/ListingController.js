const listingService = require('../services/ListingService');

/**
 * ListingController (OOP)
 * Handles HTTP requests for housing offers.
 * Enforces permissions: Admins can manage any listing, Landlords can manage their own listings.
 */
class ListingController {
  constructor(service = listingService) {
    this.listingService = service;
  }

  getAll = async (req, res) => {
    try {
      const listings = await this.listingService.searchListings(req.query);
      return res.json({
        success: true,
        count: listings.length,
        listings
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  };

  getById = async (req, res) => {
    try {
      const listing = await this.listingService.getListingById(req.params.id);
      return res.json({
        success: true,
        listing
      });
    } catch (error) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
  };

  create = async (req, res) => {
    try {
      if (req.user && req.user.role === 'student') {
        return res.status(403).json({ success: false, message: 'Students cannot publish listings.' });
      }

      const landlordId = req.user ? req.user.id : req.body.landlordId;
      const listing = await this.listingService.createListing(req.body, landlordId);
      return res.status(201).json({
        success: true,
        message: 'Listing successfully created in SQLite database!',
        listing
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  };

  update = async (req, res) => {
    try {
      const existing = await this.listingService.getListingById(req.params.id);

      // Permission check: Admin or the owner Landlord
      if (req.user && req.user.role !== 'admin' && existing.landlordId !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Permission denied: You can only edit your own listings.'
        });
      }

      const listing = await this.listingService.updateListing(req.params.id, req.body);
      return res.json({
        success: true,
        message: 'Listing updated successfully.',
        listing
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  };

  delete = async (req, res) => {
    try {
      const existing = await this.listingService.getListingById(req.params.id);

      // Permission check: Admin or the owner Landlord
      if (req.user && req.user.role !== 'admin' && existing.landlordId !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Permission denied: You can only delete your own listings.'
        });
      }

      await this.listingService.deleteListing(req.params.id);
      return res.json({
        success: true,
        message: 'Listing successfully removed.'
      });
    } catch (error) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
  };

  manageUnit = async (req, res) => {
    try {
      const listing = await this.listingService.manageUnit(req.params.id, req.params.unitId, req.body);
      return res.json({
        success: true,
        message: 'Room unit and tenancy schedule updated successfully.',
        listing
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  };
}

module.exports = new ListingController();
