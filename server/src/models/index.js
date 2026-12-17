const { sequelize } = require('../config/database');
const User = require('./User');
const Listing = require('./Listing');
const Application = require('./Application');
const Review = require('./Review');
const SupportTicket = require('./SupportTicket');
const ChatMessage = require('./ChatMessage');

/**
 * Model Registry (OOP)
 * Sets up relations and provides sync capabilities.
 */
class ModelRegistry {
  constructor() {
    this.sequelize = sequelize;
    this.User = User;
    this.Listing = Listing;
    this.Application = Application;
    this.Review = Review;
    this.SupportTicket = SupportTicket;
    this.ChatMessage = ChatMessage;
    this._setupAssociations();
  }

  _setupAssociations() {
    // Landlord -> Listings
    this.User.hasMany(this.Listing, {
      foreignKey: 'landlordId',
      as: 'listings',
      onDelete: 'CASCADE'
    });
    this.Listing.belongsTo(this.User, {
      foreignKey: 'landlordId',
      as: 'landlord'
    });

    // Student -> Applications
    this.User.hasMany(this.Application, {
      foreignKey: 'studentId',
      as: 'applications',
      onDelete: 'CASCADE'
    });
    this.Application.belongsTo(this.User, {
      foreignKey: 'studentId',
      as: 'student'
    });

    // Listing -> Applications
    this.Listing.hasMany(this.Application, {
      foreignKey: 'listingId',
      as: 'applications',
      onDelete: 'CASCADE'
    });
    this.Application.belongsTo(this.Listing, {
      foreignKey: 'listingId',
      as: 'listing'
    });

    // Reviews: Student -> Review, Listing -> Review
    this.Listing.hasMany(this.Review, {
      foreignKey: 'listingId',
      as: 'reviews',
      onDelete: 'CASCADE'
    });
    this.Review.belongsTo(this.Listing, {
      foreignKey: 'listingId',
      as: 'listing'
    });

    this.User.hasMany(this.Review, {
      foreignKey: 'studentId',
      as: 'reviews',
      onDelete: 'CASCADE'
    });
    this.Review.belongsTo(this.User, {
      foreignKey: 'studentId',
      as: 'student'
    });

    // Support Tickets: User -> SupportTickets
    this.User.hasMany(this.SupportTicket, {
      foreignKey: 'userId',
      as: 'supportTickets',
      onDelete: 'SET NULL'
    });
    this.SupportTicket.belongsTo(this.User, {
      foreignKey: 'userId',
      as: 'user'
    });
  }

  /**
   * Sync all models with SQLite database
   * @param {object} options
   */
  async sync(options = {}) {
    await this.sequelize.sync(options);
    console.log(' All Sequelize models synchronized with SQLite database.');
  }
}

const modelRegistry = new ModelRegistry();

module.exports = {
  modelRegistry,
  sequelize,
  User,
  Listing,
  Application,
  Review,
  SupportTicket,
  ChatMessage
};
