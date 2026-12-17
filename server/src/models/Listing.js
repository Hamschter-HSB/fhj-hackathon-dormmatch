const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * Listing Model Class (OOP)
 * Student dorm and apartment offers listed by landlords.
 */
class Listing extends Model {
  /**
   * Check if listing is available for move-in
   * @returns {boolean}
   */
  isAvailableForRent() {
    return this.isAvailable === true && (this.availableUnits === undefined || this.availableUnits > 0);
  }

  /**
   * Mark room as rented/unavailable or decrement available capacity
   */
  async markAsRented(untilDate = null) {
    if (this.availableUnits > 1) {
      this.availableUnits -= 1;
      this.isAvailable = this.availableUnits > 0;
    } else {
      this.availableUnits = 0;
      this.isAvailable = false;
    }
    if (untilDate) {
      this.rentedUntil = untilDate;
    }
    return await this.save();
  }

  /**
   * Mark room as available or increment available capacity
   */
  async markAsAvailable(units = null) {
    if (units !== null) {
      this.availableUnits = units;
    } else {
      this.availableUnits = Math.min(this.totalUnits || 1, (this.availableUnits || 0) + 1);
    }
    this.isAvailable = this.availableUnits > 0;
    return await this.save();
  }
}

Listing.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => `lst_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
    },
    landlordId: {
      type: DataTypes.STRING,
      allowNull: false
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    priceMonthly: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    deposit: {
      type: DataTypes.FLOAT,
      allowNull: true
    },
    allInclusive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    city: {
      type: DataTypes.STRING,
      allowNull: false
    },
    district: {
      type: DataTypes.STRING,
      allowNull: true
    },
    address: {
      type: DataTypes.STRING,
      allowNull: true
    },
    universityNearby: {
      type: DataTypes.STRING,
      allowNull: true
    },
    roomType: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'Single Studio Apartment'
    },
    sizeSqm: {
      type: DataTypes.INTEGER,
      defaultValue: 20
    },
    availableFrom: {
      type: DataTypes.STRING,
      allowNull: true
    },
    rentedUntil: {
      type: DataTypes.STRING,
      allowNull: true
    },
    contractPeriod: {
      type: DataTypes.STRING,
      defaultValue: 'Semester (6 Months)'
    },
    totalUnits: {
      type: DataTypes.INTEGER,
      defaultValue: 1
    },
    availableUnits: {
      type: DataTypes.INTEGER,
      defaultValue: 1
    },
    rentalSchedule: {
      type: DataTypes.TEXT,
      allowNull: true,
      get() {
        const raw = this.getDataValue('rentalSchedule');
        try {
          return raw ? JSON.parse(raw) : [];
        } catch {
          return [];
        }
      },
      set(val) {
        this.setDataValue('rentalSchedule', typeof val === 'string' ? val : JSON.stringify(val || []));
      }
    },
    units: {
      type: DataTypes.TEXT,
      allowNull: true,
      get() {
        const raw = this.getDataValue('units');
        try {
          return raw ? JSON.parse(raw) : [];
        } catch {
          return [];
        }
      },
      set(val) {
        this.setDataValue('units', typeof val === 'string' ? val : JSON.stringify(val || []));
      }
    },
    isAvailable: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    badgeText: {
      type: DataTypes.STRING,
      allowNull: true
    },
    images: {
      type: DataTypes.TEXT,
      allowNull: true,
      get() {
        const raw = this.getDataValue('images');
        try {
          return raw ? JSON.parse(raw) : [];
        } catch {
          return [];
        }
      },
      set(val) {
        this.setDataValue('images', typeof val === 'string' ? val : JSON.stringify(val || []));
      }
    },
    features: {
      type: DataTypes.TEXT,
      allowNull: true,
      get() {
        const raw = this.getDataValue('features');
        try {
          return raw ? JSON.parse(raw) : [];
        } catch {
          return [];
        }
      },
      set(val) {
        this.setDataValue('features', typeof val === 'string' ? val : JSON.stringify(val || []));
      }
    }
  },
  {
    sequelize,
    modelName: 'Listing',
    tableName: 'listings'
  }
);

module.exports = Listing;
