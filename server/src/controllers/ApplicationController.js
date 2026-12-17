const applicationService = require('../services/ApplicationService');

/**
 * ApplicationController (OOP)
 * Handles HTTP requests for housing applications and inquiries.
 */
class ApplicationController {
  constructor(service = applicationService) {
    this.applicationService = service;
  }

  formatApplication(app) {
    if (!app) return null;
    const plain = typeof app.toJSON === 'function' ? app.toJSON() : app;
    return {
      ...plain,
      listingTitle: plain.listing?.title || plain.listingTitle || 'Student Accommodation',
      studentName: plain.student?.name || plain.studentName || 'Student Applicant',
      studentEmail: plain.student?.email || plain.studentEmail || '',
      studentUniversity: plain.student?.university || plain.studentUniversity || 'Student',
      studentPhone: plain.student?.phone || plain.studentPhone || '',
      studentAvatar: plain.student?.avatar || plain.studentAvatar || ''
    };
  }

  getAll = async (req, res) => {
    try {
      const { studentId, landlordId, listingId, status } = req.query;
      const applications = await this.applicationService.getApplications({
        studentId,
        landlordId,
        listingId,
        status
      });

      const formatted = applications.map((app) => this.formatApplication(app));

      return res.json({
        success: true,
        count: formatted.length,
        applications: formatted
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  };

  create = async (req, res) => {
    try {
      const studentId = req.user ? req.user.id : req.body.studentId;
      const application = await this.applicationService.submitApplication({
        ...req.body,
        studentId
      });
      return res.status(201).json({
        success: true,
        message: 'Inquiry and application sent to landlord successfully!',
        application: this.formatApplication(application)
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  };

  updateStatus = async (req, res) => {
    try {
      const { status, unitId, unitNumber, leaseStartDate, leaseEndDate, contractPeriod, monthlyRent } = req.body;
      const application = await this.applicationService.updateStatus(req.params.id, status, {
        unitId,
        unitNumber,
        leaseStartDate,
        leaseEndDate,
        contractPeriod,
        monthlyRent
      });
      return res.json({
        success: true,
        message: `Status updated to "${status.toUpperCase()}".`,
        application: this.formatApplication(application)
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  };

  assignRoom = async (req, res) => {
    try {
      const application = await this.applicationService.assignRoom(req.params.id, req.body);
      return res.json({
        success: true,
        message: `Room "${application.assignedUnitNumber}" successfully assigned!`,
        application: this.formatApplication(application)
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  };
}

module.exports = new ApplicationController();
