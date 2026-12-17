const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * ChatMessage Model (OOP)
 * Stores direct messaging between students / prospective tenants and landlords.
 */
const ChatMessage = sequelize.define('ChatMessage', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true
  },
  conversationId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  senderId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  senderName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  senderRole: {
    type: DataTypes.STRING,
    defaultValue: 'student'
  },
  senderAvatar: {
    type: DataTypes.STRING,
    allowNull: true
  },
  receiverId: {
    type: DataTypes.STRING,
    allowNull: false
  },
  receiverName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  receiverRole: {
    type: DataTypes.STRING,
    defaultValue: 'landlord'
  },
  listingId: {
    type: DataTypes.STRING,
    allowNull: true
  },
  listingTitle: {
    type: DataTypes.STRING,
    allowNull: true
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  read: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'chat_messages',
  timestamps: true,
  indexes: [
    { fields: ['conversationId'] },
    { fields: ['senderId'] },
    { fields: ['receiverId'] }
  ]
});

module.exports = ChatMessage;
