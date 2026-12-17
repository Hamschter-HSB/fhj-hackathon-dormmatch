const { DataTypes, Model, Op } = require('sequelize');
const bcrypt = require('bcryptjs');
const { sequelize } = require('../config/database');

/**
 * User Model Class (OOP)
 * Supports Student, Landlord, and Admin roles.
 */
class User extends Model {
  /**
   * Verify password against bcrypt hash
   * @param {string} plainPassword
   * @returns {boolean}
   */
  verifyPassword(plainPassword) {
    if (!this.passwordHash || !plainPassword) return false;
    return bcrypt.compareSync(plainPassword, this.passwordHash);
  }

  /**
   * Set hashed password
   * @param {string} plainPassword
   */
  setPassword(plainPassword) {
    this.passwordHash = bcrypt.hashSync(plainPassword, 10);
  }

  /**
   * Role check helpers
   */
  isStudent() {
    return this.role === 'student';
  }

  isLandlord() {
    return this.role === 'landlord';
  }

  isAdmin() {
    return this.role === 'admin';
  }

  /**
   * Safe representation without sensitive password hash
   * @returns {object}
   */
  toSafeObject() {
    const values = { ...this.get() };
    delete values.passwordHash;
    return values;
  }

  toJSON() {
    return this.toSafeObject();
  }

  /**
   * Static lookup by email or username
   * @param {string} identifier
   */
  static async findByIdentifier(identifier) {
    if (!identifier) return null;
    const clean = identifier.trim().toLowerCase();
    return await this.findOne({
      where: {
        [Op.or]: [
          sequelize.where(sequelize.fn('LOWER', sequelize.col('email')), clean),
          sequelize.where(sequelize.fn('LOWER', sequelize.col('username')), clean)
        ]
      }
    });
  }

  /**
   * Static lookup by email
   * @param {string} email
   */
  static async findByEmail(email) {
    if (!email) return null;
    return await this.findOne({
      where: sequelize.where(
        sequelize.fn('LOWER', sequelize.col('email')),
        email.trim().toLowerCase()
      )
    });
  }

  /**
   * Static lookup by role
   * @param {string} role
   */
  static async findByRole(role) {
    return await this.findAll({ where: { role } });
  }
}

User.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
      defaultValue: () => `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
    },
    username: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    passwordHash: {
      type: DataTypes.STRING,
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM('student', 'landlord', 'admin'),
      allowNull: false,
      defaultValue: 'student'
    },
    university: {
      type: DataTypes.STRING,
      allowNull: true
    },
    company: {
      type: DataTypes.STRING,
      allowNull: true
    },
    // Landlord commercial business information
    businessRegNumber: {
      type: DataTypes.STRING,
      allowNull: true // Firmenbuchnummer / Gewerberegisternummer
    },
    taxId: {
      type: DataTypes.STRING,
      allowNull: true // UID-Nummer / Steuernummer
    },
    businessAddress: {
      type: DataTypes.STRING,
      allowNull: true // Offizielle Gewerbeadresse
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: true
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    avatar: {
      type: DataTypes.STRING,
      allowNull: true
    },
    verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    rating: {
      type: DataTypes.FLOAT,
      defaultValue: 5.0
    },
    totalListings: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive', 'suspended'),
      defaultValue: 'active'
    }
  },
  {
    sequelize,
    modelName: 'User',
    tableName: 'users'
  }
);

module.exports = User;
