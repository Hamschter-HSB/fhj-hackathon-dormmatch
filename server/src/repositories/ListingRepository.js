const { Op } = require('sequelize');
const { Listing, User } = require('../models');

let schemaEnsured = false;

async function ensureListingSchema(sequelize) {
  if (schemaEnsured || !sequelize) return;
  try {
    const [columns] = await sequelize.query("PRAGMA table_info('listings');");
    const existing = (columns || []).map(c => c.name);
    const toAdd = [
      { name: 'rentedUntil', type: 'TEXT' },
      { name: 'contractPeriod', type: "TEXT DEFAULT 'Semester (6 Months)'" },
      { name: 'totalUnits', type: 'INTEGER DEFAULT 1' },
      { name: 'availableUnits', type: 'INTEGER DEFAULT 1' },
      { name: 'rentalSchedule', type: 'TEXT' },
      { name: 'units', type: 'TEXT' },
      { name: 'availableFrom', type: 'TEXT' }
    ];
    for (const col of toAdd) {
      if (!existing.includes(col.name)) {
        console.log(`[ListingRepository] Adding missing column '${col.name}' to 'listings'...`);
        await sequelize.query(`ALTER TABLE listings ADD COLUMN ${col.name} ${col.type};`);
      }
    }
    schemaEnsured = true;
  } catch (err) {
    console.error('[ListingRepository] Schema ensure failed:', err.message);
  }
}

/**
 * ListingRepository (OOP)
 * Handles database operations for student dorm listings.
 */
class ListingRepository {
  constructor(listingModel = Listing) {
    this.model = listingModel;
  }

  async findById(id) {
    await ensureListingSchema(this.model.sequelize);
    return await this.model.findByPk(id, {
      include: [
        {
          model: User,
          as: 'landlord',
          attributes: ['id', 'name', 'email', 'avatar', 'rating', 'company', 'phone', 'verified']
        }
      ]
    });
  }

  async findAll({ city, maxPrice, roomType, verifiedOnly, availableOnly, search, landlordId } = {}) {
    await ensureListingSchema(this.model.sequelize);
    const where = {};

    if (city && city !== 'All' && city !== 'Alle') {
      where.city = { [Op.like]: `%${city}%` };
    }

    if (maxPrice) {
      where.priceMonthly = { [Op.lte]: Number(maxPrice) };
    }

    if (roomType && roomType !== 'All' && roomType !== 'Alle') {
      const typeMap = {
        'Einzelapartment': 'Single Studio Apartment',
        'WG-Zimmer': 'Shared Flat (WG)',
        'Einzelzimmer Wohnheim': 'Dorm Single Room',
        'Doppelzimmer Wohnheim': 'Double Room (Shared)',
        'Single Studio Apartment': 'Single Studio Apartment',
        'Shared Flat (WG)': 'Shared Flat (WG)',
        'Dorm Single Room': 'Dorm Single Room',
        'Double Room (Shared)': 'Double Room (Shared)'
      };
      const mapped = typeMap[roomType] || roomType;
      where[Op.or] = [
        { roomType: roomType },
        { roomType: mapped },
        { roomType: { [Op.like]: `%${mapped.split(' ')[0]}%` } }
      ];
    }

    if (verifiedOnly === true || verifiedOnly === 'true') {
      where.verified = true;
    }

    if (availableOnly === true || availableOnly === 'true') {
      where.isAvailable = true;
    }

    if (landlordId) {
      where.landlordId = landlordId;
    }

    if (search) {
      const term = `%${search.toLowerCase()}%`;
      where[Op.or] = [
        { title: { [Op.like]: term } },
        { description: { [Op.like]: term } },
        { universityNearby: { [Op.like]: term } },
        { district: { [Op.like]: term } },
        { city: { [Op.like]: term } }
      ];
    }

    return await this.model.findAll({
      where,
      include: [
        {
          model: User,
          as: 'landlord',
          attributes: ['id', 'name', 'email', 'avatar', 'rating', 'company', 'phone', 'verified']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
  }

  async create(listingData) {
    return await this.model.create(listingData);
  }

  async update(id, updates) {
    const listing = await this.model.findByPk(id);
    if (!listing) return null;
    return await listing.update(updates);
  }

  async delete(id) {
    const listing = await this.model.findByPk(id);
    if (!listing) return false;
    await listing.destroy();
    return true;
  }
}

module.exports = new ListingRepository();
