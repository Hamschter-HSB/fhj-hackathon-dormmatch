const { Op } = require('sequelize');
const { User, Listing } = require('../models');

/**
 * UserRepository (OOP)
 * Handles database operations for User entities.
 */
class UserRepository {
  constructor(userModel = User) {
    this.model = userModel;
  }

  async findById(id) {
    return await this.model.findByPk(id);
  }

  async findByEmail(email) {
    return await this.model.findByEmail(email);
  }

  async findByIdentifier(identifier) {
    return await this.model.findByIdentifier(identifier);
  }

  async findAll({ role, search, status } = {}) {
    const where = {};

    if (role && role !== 'all') {
      where.role = role;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      const term = `%${search.toLowerCase()}%`;
      where[Op.or] = [
        { name: { [Op.like]: term } },
        { email: { [Op.like]: term } },
        { username: { [Op.like]: term } },
        { university: { [Op.like]: term } },
        { company: { [Op.like]: term } }
      ];
    }

    return await this.model.findAll({
      where,
      order: [['createdAt', 'DESC']]
    });
  }

  async create(userData) {
    return await this.model.create(userData);
  }

  async update(id, updates) {
    const user = await this.findById(id);
    if (!user) return null;
    return await user.update(updates);
  }

  async delete(id) {
    const user = await this.findById(id);
    if (!user) return false;
    await user.destroy();
    return true;
  }

  async getStats() {
    const total = await this.model.count();
    const students = await this.model.count({ where: { role: 'student' } });
    const landlords = await this.model.count({ where: { role: 'landlord' } });
    const admins = await this.model.count({ where: { role: 'admin' } });
    const verified = await this.model.count({ where: { verified: true } });

    return {
      total,
      students,
      landlords,
      admins,
      verified
    };
  }
}

module.exports = new UserRepository();
