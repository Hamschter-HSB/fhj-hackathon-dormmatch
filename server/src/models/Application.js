const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * Application Model Class (OOP)
 * Tracks student inquiries and offer acceptances.
 */
class Application extends Model {
  /**
   * Check if application is pending review
   */
  isPending() {
    return this.status === 'pending';
  }

  /**
   * Accept this application
   */
  async accept() {
    this.status = 'accepted';
    return await this.save();
  }

  /**
   * Reject this application
   */
  async reject() {
    this.status = 'rejected';
    return await this.save();
  }
}

Application.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => `app_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
    },
    listingId: {
      type: DataTypes.STRING,
      allowNull: false
    },
    studentId: {
      type: DataTypes.STRING,
      allowNull: false
    },
    landlordId: {
      type: DataTypes.STRING,
      allowNull: true
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    moveInDate: {
      type: DataTypes.STRING,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('pending', 'accepted', 'rejected'),
      defaultValue: 'pending',
      allowNull: false
    },
    assignedUnitId: {
      type: DataTypes.STRING,
      allowNull: true
    },
    assignedUnitNumber: {
      type: DataTypes.STRING,
      allowNull: true
    },
    leaseStartDate: {
      type: DataTypes.STRING,
      allowNull: true
    },
    leaseEndDate: {
      type: DataTypes.STRING,
      allowNull: true
    },
    contractPeriod: {
      type: DataTypes.STRING,
      allowNull: true
    },
    monthlyRent: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    tenancyStatus: {
      type: DataTypes.STRING,
      defaultValue: 'pending',
      allowNull: false
    }
  },
  {
    sequelize,
    modelName: 'Application',
    tableName: 'applications'
  }
);

module.exports = Application;
