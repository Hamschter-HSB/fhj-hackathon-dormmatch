const applicationRepository = require('../repositories/ApplicationRepository');
const listingRepository = require('../repositories/ListingRepository');
const userRepository = require('../repositories/UserRepository');

/**
 * ApplicationService (OOP)
 * Business logic for student room requests and landlord decisions.
 */
class ApplicationService {
  constructor(appRepo = applicationRepository, listingRepo = listingRepository, userRepo = userRepository) {
    this.appRepo = appRepo;
    this.listingRepo = listingRepo;
    this.userRepo = userRepo;
  }

  async getApplications(filters = {}) {
    return await this.appRepo.findAll(filters);
  }

  async submitApplication({ listingId, studentId, message, moveInDate }) {
    if (!listingId || !studentId) {
      throw new Error('listingId and studentId are required.');
    }

    const listing = await this.listingRepo.findById(listingId);
    if (!listing) {
      throw new Error('Listing not found.');
    }

    const student = await this.userRepo.findById(studentId);
    if (!student) {
      throw new Error('Student user not found.');
    }

    const newApp = await this.appRepo.create({
      listingId,
      studentId,
      landlordId: listing.landlordId,
      message: message || 'I am interested in this room and would like to accept the offer!',
      moveInDate: moveInDate || listing.availableFrom,
      status: 'pending'
    });

    return await this.appRepo.findById(newApp.id);
  }

  async assignRoom(applicationId, { unitId, unitNumber, leaseStartDate, leaseEndDate, contractPeriod, monthlyRent }) {
    const app = await this.appRepo.findById(applicationId);
    if (!app) {
      throw new Error('Application not found.');
    }

    const listing = await this.listingRepo.findById(app.listingId);
    if (!listing) {
      throw new Error('Associated listing not found.');
    }

    // Parse units
    let units = listing.units;
    if (typeof units === 'string') {
      try { units = JSON.parse(units); } catch (e) { units = []; }
    }
    if (!Array.isArray(units)) {
      units = [];
    }

    // Find the target unit or first available
    let targetUnit = null;
    if (unitId) {
      targetUnit = units.find(u => u.unitId === unitId);
    } else if (unitNumber) {
      targetUnit = units.find(u => u.unitNumber === unitNumber);
    }
    if (!targetUnit) {
      targetUnit = units.find(u => u.status === 'available') || units[0];
    }

    const studentName = app.student ? app.student.name : 'Student Tenant';
    const finalUnitNumber = unitNumber || (targetUnit ? targetUnit.unitNumber : 'Room 1');
    const finalUnitId = unitId || (targetUnit ? targetUnit.unitId : `unit_${Date.now()}`);
    const finalStartDate = leaseStartDate || app.moveInDate || listing.availableFrom || new Date().toISOString().split('T')[0];
    const finalEndDate = leaseEndDate || '2027-02-28';
    const finalPeriod = contractPeriod || listing.contractPeriod || 'Semester (6 Months)';
    const finalRent = monthlyRent || listing.priceMonthly;

    // Update listing unit if present
    if (targetUnit) {
      targetUnit.status = 'rented';
      targetUnit.tenantName = studentName;
      targetUnit.tenantId = app.studentId;
      targetUnit.rentedFrom = finalStartDate;
      targetUnit.rentedUntil = finalEndDate;
      targetUnit.contractPeriod = finalPeriod;
      targetUnit.availableFromNext = finalEndDate;
    } else if (units.length > 0) {
      units[0].status = 'rented';
      units[0].tenantName = studentName;
      units[0].tenantId = app.studentId;
      units[0].rentedFrom = finalStartDate;
      units[0].rentedUntil = finalEndDate;
      units[0].contractPeriod = finalPeriod;
    }

    // Recalculate listing availability
    const occupiedCount = units.filter(u => u.status === 'rented').length;
    const totalUnits = listing.totalUnits || (units.length > 0 ? units.length : 1);
    const availableUnits = Math.max(0, totalUnits - occupiedCount);

    await listing.update({
      units,
      availableUnits,
      isAvailable: availableUnits > 0,
      rentedUntil: finalEndDate
    });

    // Update application record
    await this.appRepo.update(applicationId, {
      status: 'accepted',
      assignedUnitId: finalUnitId,
      assignedUnitNumber: finalUnitNumber,
      leaseStartDate: finalStartDate,
      leaseEndDate: finalEndDate,
      contractPeriod: finalPeriod,
      monthlyRent: finalRent,
      tenancyStatus: 'active'
    });

    return await this.appRepo.findById(applicationId);
  }

  async updateStatus(applicationId, newStatus, assignmentData = {}) {
    if (!['pending', 'accepted', 'rejected'].includes(newStatus)) {
      throw new Error('Status must be "pending", "accepted", or "rejected".');
    }

    if (newStatus === 'accepted') {
      return await this.assignRoom(applicationId, assignmentData);
    }

    const app = await this.appRepo.findById(applicationId);
    if (!app) {
      throw new Error('Application not found.');
    }

    // If declining an application that was previously assigned, release that unit
    if (newStatus === 'rejected' && app.assignedUnitId && app.listing) {
      const listing = await this.listingRepo.findById(app.listingId);
      if (listing) {
        let units = listing.units;
        if (typeof units === 'string') {
          try { units = JSON.parse(units); } catch (e) { units = []; }
        }
        if (Array.isArray(units)) {
          const unit = units.find(u => u.unitId === app.assignedUnitId || u.unitNumber === app.assignedUnitNumber);
          if (unit) {
            unit.status = 'available';
            delete unit.tenantName;
            delete unit.tenantId;
          }
          const occupiedCount = units.filter(u => u.status === 'rented').length;
          const totalUnits = listing.totalUnits || units.length;
          const availableUnits = Math.max(0, totalUnits - occupiedCount);
          await listing.update({
            units,
            availableUnits,
            isAvailable: availableUnits > 0
          });
        }
      }
    }

    await this.appRepo.update(applicationId, {
      status: newStatus,
      tenancyStatus: newStatus === 'rejected' ? 'declined' : 'pending'
    });

    return await this.appRepo.findById(applicationId);
  }
}

module.exports = new ApplicationService();
