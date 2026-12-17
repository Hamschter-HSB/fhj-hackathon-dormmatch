const listingRepository = require('../repositories/ListingRepository');
const userRepository = require('../repositories/UserRepository');

/**
 * ListingService (OOP)
 * Business logic for dorm & room listings.
 */
class ListingService {
  constructor(listingRepo = listingRepository, userRepo = userRepository) {
    this.listingRepo = listingRepo;
    this.userRepo = userRepo;
  }

  async searchListings(filters = {}) {
    return await this.listingRepo.findAll(filters);
  }

  async getListingById(id) {
    const listing = await this.listingRepo.findById(id);
    if (!listing) {
      throw new Error('Listing not found.');
    }
    return listing;
  }

  async createListing(data, landlordId) {
    if (!data.title || !data.priceMonthly || !data.city) {
      throw new Error('Title, monthly price, and city are required.');
    }

    // Verify landlord exists
    const actualLandlordId = landlordId || data.landlordId;
    let landlord = null;
    if (actualLandlordId) {
      landlord = await this.userRepo.findById(actualLandlordId);
    }

    const newListing = await this.listingRepo.create({
      landlordId: actualLandlordId || 'user_landlord_1',
      title: data.title,
      description: data.description || 'Modern student dorm room.',
      priceMonthly: Number(data.priceMonthly),
      deposit: Number(data.deposit) || Number(data.priceMonthly) * 2,
      allInclusive: data.allInclusive !== undefined ? Boolean(data.allInclusive) : true,
      city: data.city,
      district: data.district || data.city,
      address: data.address || `${data.city} Center`,
      universityNearby: data.universityNearby || 'Close to public transit and universities',
      roomType: data.roomType || 'Single Studio Apartment',
      sizeSqm: Number(data.sizeSqm) || 20,
      availableFrom: data.availableFrom || new Date().toISOString().split('T')[0],
      isAvailable: data.isAvailable !== undefined ? Boolean(data.isAvailable) : true,
      verified: true,
      badgeText: data.badgeText || 'Verified Host',
      images: data.images && data.images.length > 0 ? data.images : [
        'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80'
      ],
      features: data.features || ['Furnished', 'High-speed WiFi included', 'Private Bathroom']
    });

    if (landlord) {
      landlord.totalListings = (landlord.totalListings || 0) + 1;
      await landlord.save();
    }

    return await this.getListingById(newListing.id);
  }

  async updateListing(id, updates) {
    const updated = await this.listingRepo.update(id, updates);
    if (!updated) {
      throw new Error('Listing not found.');
    }
    return await this.getListingById(id);
  }

  async deleteListing(id) {
    const success = await this.listingRepo.delete(id);
    if (!success) {
      throw new Error('Listing not found.');
    }
    return true;
  }

  async manageUnit(listingId, unitId, unitData = {}) {
    const listing = await this.getListingById(listingId);
    if (!listing) {
      throw new Error('Listing not found.');
    }

    let units = listing.units;
    if (typeof units === 'string') {
      try { units = JSON.parse(units); } catch (e) { units = []; }
    }
    if (!Array.isArray(units)) {
      units = [];
    }

    const { action = 'update' } = unitData;

    let targetUnit = units.find(u => u.unitId === unitId || u.unitNumber === unitId);

    if (action === 'vacate') {
      // Check out / vacate the room
      if (targetUnit) {
        targetUnit.status = 'available';
        targetUnit.availableFrom = unitData.availableFrom || new Date().toISOString().split('T')[0];
        targetUnit.availableFromNext = targetUnit.availableFrom;
        delete targetUnit.tenantName;
        delete targetUnit.tenantId;
        delete targetUnit.rentedFrom;
        delete targetUnit.rentedUntil;
      }
    } else if (action === 'assign' || action === 'update') {
      if (targetUnit) {
        if (unitData.status !== undefined) targetUnit.status = unitData.status;
        if (unitData.unitNumber !== undefined) targetUnit.unitNumber = unitData.unitNumber;
        if (unitData.floor !== undefined) targetUnit.floor = unitData.floor;
        if (unitData.tenantName !== undefined) {
          targetUnit.tenantName = unitData.tenantName;
          if (unitData.tenantName) targetUnit.status = 'rented';
        }
        if (unitData.tenantId !== undefined) targetUnit.tenantId = unitData.tenantId;
        if (unitData.rentedFrom !== undefined) targetUnit.rentedFrom = unitData.rentedFrom;
        if (unitData.rentedUntil !== undefined) targetUnit.rentedUntil = unitData.rentedUntil;
        if (unitData.contractPeriod !== undefined) targetUnit.contractPeriod = unitData.contractPeriod;
        if (unitData.availableFrom !== undefined) targetUnit.availableFrom = unitData.availableFrom;
        if (unitData.availableFromNext !== undefined) targetUnit.availableFromNext = unitData.availableFromNext;
      } else {
        // Add a brand new unit
        const newUnit = {
          unitId: unitId || `unit_${Date.now()}`,
          unitNumber: unitData.unitNumber || `Room ${units.length + 1}`,
          floor: unitData.floor || '1st Floor',
          status: unitData.tenantName ? 'rented' : 'available',
          tenantName: unitData.tenantName || null,
          tenantId: unitData.tenantId || null,
          rentedFrom: unitData.rentedFrom || null,
          rentedUntil: unitData.rentedUntil || null,
          contractPeriod: unitData.contractPeriod || 'Semester (6 Months)',
          availableFrom: unitData.availableFrom || new Date().toISOString().split('T')[0],
          availableFromNext: unitData.rentedUntil || new Date().toISOString().split('T')[0]
        };
        units.push(newUnit);
      }
    }

    // Recalculate listing metrics
    const totalUnits = Math.max(listing.totalUnits || 0, units.length);
    const rentedCount = units.filter(u => u.status === 'rented').length;
    const availableUnits = Math.max(0, totalUnits - rentedCount);

    await listing.update({
      units,
      totalUnits,
      availableUnits,
      isAvailable: availableUnits > 0
    });

    return await this.getListingById(listingId);
  }
}

module.exports = new ListingService();
