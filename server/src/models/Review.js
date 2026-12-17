const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * Review Model Class (OOP)
 * Allows accepted students to rate and review their accommodation.
 */
class Review extends Model {}

Review.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => `rev_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
    },
    listingId: {
      type: DataTypes.STRING,
      allowNull: false
    },
    studentId: {
      type: DataTypes.STRING,
      allowNull: false
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1, max: 5 }
    },
    comment: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    cleanliness: {
      type: DataTypes.INTEGER,
      defaultValue: 5,
      validate: { min: 1, max: 5 }
    },
    locationRating: {
      type: DataTypes.INTEGER,
      defaultValue: 5,
      validate: { min: 1, max: 5 }
    },
    landlordRating: {
      type: DataTypes.INTEGER,
      defaultValue: 5,
      validate: { min: 1, max: 5 }
    }
  },
  {
    sequelize,
    modelName: 'Review',
    tableName: 'reviews'
  }
);

module.exports = Review;
