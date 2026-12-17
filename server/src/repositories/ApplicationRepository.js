const { Application, Listing, User } = require('../models');

let schemaEnsured = false;

async function ensureApplicationSchema(sequelize) {
  if (schemaEnsured || !sequelize) return;
  try {
    const [columns] = await sequelize.query("PRAGMA table_info('applications');");
    const existing = (columns || []).map(c => c.name);
    const toAdd = [
      { name: 'assignedUnitId', type: 'TEXT' },
      { name: 'assignedUnitNumber', type: 'TEXT' },
      { name: 'leaseStartDate', type: 'TEXT' },
      { name: 'leaseEndDate', type: 'TEXT' },
      { name: 'contractPeriod', type: 'TEXT' },
      { name: 'monthlyRent', type: 'REAL' },
      { name: 'tenancyStatus', type: "TEXT DEFAULT 'pending'" }
    ];
    for (const col of toAdd) {
      if (!existing.includes(col.name)) {
        console.log(`[ApplicationRepository] Adding missing column '${col.name}' to 'applications'...`);
        await sequelize.query(`ALTER TABLE applications ADD COLUMN ${col.name} ${col.type};`);
      }
    }
    schemaEnsured = true;
  } catch (err) {
    console.error('[ApplicationRepository] Schema ensure failed:', err.message);
  }
}

/**
 * ApplicationRepository (OOP)
 * Handles database operations for student applications and inquiries.
 */
class ApplicationRepository {
  constructor(appModel = Application) {
    this.model = appModel;
  }

  async findById(id) {
    await ensureApplicationSchema(this.model.sequelize);
    return await this.model.findByPk(id, {
      include: [
        {
          model: Listing,
          as: 'listing',
          include: [
            {
              model: User,
              as: 'landlord',
              attributes: ['id', 'name', 'email', 'avatar', 'company', 'phone', 'businessAddress', 'verified']
            }
          ]
        },
        {
          model: User,
          as: 'student',
          attributes: ['id', 'name', 'email', 'avatar', 'university', 'phone']
        }
      ]
    });
  }

  async findAll({ studentId, landlordId, listingId, status } = {}) {
    await ensureApplicationSchema(this.model.sequelize);
    const where = {};

    if (studentId) where.studentId = studentId;
    if (landlordId) where.landlordId = landlordId;
    if (listingId) where.listingId = listingId;
    if (status) where.status = status;

    return await this.model.findAll({
      where,
      include: [
        {
          model: Listing,
          as: 'listing',
          include: [
            {
              model: User,
              as: 'landlord',
              attributes: ['id', 'name', 'email', 'avatar', 'company', 'phone', 'businessAddress', 'verified']
            }
          ]
        },
        {
          model: User,
          as: 'student',
          attributes: ['id', 'name', 'email', 'avatar', 'university', 'phone']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
  }

  async create(appData) {
    await ensureApplicationSchema(this.model.sequelize);
    return await this.model.create(appData);
  }

  async update(id, updates) {
    await ensureApplicationSchema(this.model.sequelize);
    const app = await this.model.findByPk(id);
    if (!app) return null;
    return await app.update(updates);
  }

  async updateStatus(id, status) {
    await ensureApplicationSchema(this.model.sequelize);
    const app = await this.model.findByPk(id);
    if (!app) return null;
    app.status = status;
    return await app.save();
  }
}

module.exports = new ApplicationRepository();

