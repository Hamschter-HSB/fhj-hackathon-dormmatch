const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * SupportTicket Model (OOP)
 * Handles inquiries and issues submitted by students or landlords.
 */
class SupportTicket extends Model {}

SupportTicket.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => `ticket_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
    },
    ticketNumber: {
      type: DataTypes.STRING,
      allowNull: false
    },
    userId: {
      type: DataTypes.STRING,
      allowNull: true
    },
    userName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    userEmail: {
      type: DataTypes.STRING,
      allowNull: false
    },
    userRole: {
      type: DataTypes.STRING,
      defaultValue: 'student'
    },
    category: {
      type: DataTypes.STRING,
      defaultValue: 'General Support'
    },
    priority: {
      type: DataTypes.STRING,
      defaultValue: 'Normal'
    },
    subject: {
      type: DataTypes.STRING,
      allowNull: false
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('open', 'in_progress', 'resolved', 'closed'),
      defaultValue: 'open',
      allowNull: false
    },
    adminReply: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    repliedAt: {
      type: DataTypes.STRING,
      allowNull: true
    },
    repliedBy: {
      type: DataTypes.STRING,
      allowNull: true
    }
  },
  {
    sequelize,
    modelName: 'SupportTicket',
    tableName: 'support_tickets'
  }
);

module.exports = SupportTicket;
