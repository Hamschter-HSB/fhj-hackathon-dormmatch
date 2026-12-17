const bcrypt = require('bcryptjs');
const { modelRegistry, User, Listing, Application, Review, SupportTicket, ChatMessage } = require('../models');

/**
 * DatabaseSeeder (OOP)
 * Seeds comprehensive realistic Austrian student housing data:
 * - 3 Admins (admin/admin, moderator/admin, supervisor/admin)
 * - 6 Commercial Landlords & Student Housing Foundations (Vienna, Graz, Linz, etc.)
 * - 7 Students across Austrian Universities (Uni Wien, WU, TU Graz, MedUni Graz, BOKU, JKU, KUG)
 * - 11 Authentic Student Residences & Accommodations (Wien, Graz, Linz, Salzburg)
 * - Realistic Multi-Unit Rental Schedules, Applications, Reviews, and Support Inquiries
 */
class DatabaseSeeder {
  constructor() {
    this.models = modelRegistry;
  }

  async migrateSchema() {
    try {
      const [columns] = await this.models.sequelize.query("PRAGMA table_info('listings');");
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
          console.log(` Adding missing column '${col.name}' to 'listings' table...`);
          await this.models.sequelize.query(`ALTER TABLE listings ADD COLUMN ${col.name} ${col.type};`);
        }
      }

      const [appCols] = await this.models.sequelize.query("PRAGMA table_info('applications');");
      const existingAppCols = (appCols || []).map(c => c.name);
      const appColsToAdd = [
        { name: 'assignedUnitId', type: 'TEXT' },
        { name: 'assignedUnitNumber', type: 'TEXT' },
        { name: 'leaseStartDate', type: 'TEXT' },
        { name: 'leaseEndDate', type: 'TEXT' },
        { name: 'contractPeriod', type: 'TEXT' },
        { name: 'monthlyRent', type: 'REAL' },
        { name: 'tenancyStatus', type: "TEXT DEFAULT 'pending'" }
      ];
      for (const col of appColsToAdd) {
        if (!existingAppCols.includes(col.name)) {
          console.log(` Adding missing column '${col.name}' to 'applications' table...`);
          await this.models.sequelize.query(`ALTER TABLE applications ADD COLUMN ${col.name} ${col.type};`);
        }
      }
    } catch (err) {
      console.error('Error during SQLite schema migration:', err.message);
    }
  }

  /**
   * Generates the list of demo landlords with authentic Austrian commercial data
   */
  getLandlordsData() {
    return [
      {
        id: 'usr_landlord_1',
        username: 'gruber',
        name: 'Campus Living Vienna (Mr. Gruber)',
        email: 'gruber@campusliving-vienna.at',
        passwordHash: bcrypt.hashSync('password123', 10),
        role: 'landlord',
        company: 'Campus Living Real Estate GmbH',
        businessRegNumber: 'FN 498231 a',
        taxId: 'ATU73829104',
        businessAddress: 'Welthandelsplatz 1, 1020 Wien',
        university: 'Partner of WU Vienna & TU Vienna',
        phone: '+43 1 5051234',
        bio: 'Official student housing provider in Vienna Leopoldstadt & Wieden. Fully certified commercial operator with 24/7 facility service.',
        verified: true,
        avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=250&q=80',
        rating: 4.9,
        totalListings: 2,
        status: 'active'
      },
      {
        id: 'usr_landlord_2',
        username: 'bauer',
        name: 'Dr. Helene Bauer (Mozart Residence Graz)',
        email: 'h.bauer@mozart-dorm-graz.at',
        passwordHash: bcrypt.hashSync('password123', 10),
        role: 'landlord',
        company: 'Styrian Student Housing Foundation',
        businessRegNumber: 'FN 123987 m',
        taxId: 'ATU55443322',
        businessAddress: 'Halbärthgasse 12, 8010 Graz',
        university: 'Near Uni Graz & MedUni Graz',
        phone: '+43 316 889900',
        bio: 'Non-profit foundation managing subsidized and historic student dormitories in the university quarter of Graz.',
        verified: true,
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
        rating: 4.8,
        totalListings: 2,
        status: 'active'
      },
      {
        id: 'usr_landlord_3',
        username: 'stuwo',
        name: 'STUWO Student Housing Austria (Mag. Stefan Kolar)',
        email: 's.kolar@stuwo.at',
        passwordHash: bcrypt.hashSync('password123', 10),
        role: 'landlord',
        company: 'STUWO Gemeinnützige Bau-, Wohn- und Betreuungsgesellschaft mbH',
        businessRegNumber: 'FN 98452 z',
        taxId: 'ATU15893041',
        businessAddress: 'Strozzigasse 6-8, 1080 Wien',
        university: 'Partner of TU Wien, BOKU & JKU Linz',
        phone: '+43 1 404930',
        bio: 'Leading Austrian non-profit student housing institution. All-inclusive rents with fitness room, in-house sauna, high-speed fiber internet, and student lounges.',
        verified: true,
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=250&q=80',
        rating: 4.9,
        totalListings: 2,
        status: 'active'
      },
      {
        id: 'usr_landlord_4',
        username: 'greenbox',
        name: 'Greenbox Student Living Graz (Dipl.-Ing. Markus Leitner)',
        email: 'leitner@greenbox.at',
        passwordHash: bcrypt.hashSync('password123', 10),
        role: 'landlord',
        company: 'GREENBOX Graz Wohnheim Betriebs GmbH',
        businessRegNumber: 'FN 312784 p',
        taxId: 'ATU64589213',
        businessAddress: 'Grenadiergasse 14, 8020 Graz',
        university: 'Direct connections to FH Joanneum, TU Graz & Karl-Franzens-Uni',
        phone: '+43 316 545300',
        bio: 'Eco-certified modern student living in Graz. Featuring indoor bouldering wall, gym, co-working hub, and solar rooftop terraces.',
        verified: true,
        avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=250&q=80',
        rating: 4.9,
        totalListings: 2,
        status: 'active'
      },
      {
        id: 'usr_landlord_5',
        username: 'oejab',
        name: 'ÖJAB Housing Foundation (Elisabeth Wallner)',
        email: 'e.wallner@oejab.at',
        passwordHash: bcrypt.hashSync('password123', 10),
        role: 'landlord',
        company: 'Österreichische Jungarbeiterbewegung (ÖJAB)',
        businessRegNumber: 'ZVR 349812903',
        taxId: 'ATU38291045',
        businessAddress: 'Mittelgasse 16, 1060 Wien',
        university: 'Near Uni Wien, BOKU & TU Wien',
        phone: '+43 1 5979735',
        bio: 'Non-profit institution promoting intercultural education and affordable student residences in Vienna and across Austria.',
        verified: true,
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=250&q=80',
        rating: 4.7,
        totalListings: 2,
        status: 'active'
      },
      {
        id: 'usr_landlord_6',
        username: 'hub_vienna',
        name: 'The Social Hub Vienna (Maximilian von Preen)',
        email: 'vienna@thesocialhub.co',
        passwordHash: bcrypt.hashSync('password123', 10),
        role: 'landlord',
        company: 'The Social Hub Wien Operations GmbH',
        businessRegNumber: 'FN 489210 f',
        taxId: 'ATU74218932',
        businessAddress: 'Nordbahnstraße 47, 1020 Wien',
        university: 'Praterstern Hub - Quick access to WU, Uni Wien & TU',
        phone: '+43 1 8909890',
        bio: 'Boutique community hub combining designer student suites, co-working spaces, gym, Swapfiets e-bikes, and vibrant networking.',
        verified: true,
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80',
        rating: 4.9,
        totalListings: 1,
        status: 'active'
      }
    ];
  }

  /**
   * Generates realistic student user profiles
   */
  getStudentsData() {
    return [
      {
        id: 'usr_student_1',
        username: 'lukas',
        name: 'Lukas Weber',
        email: 'lukas.student@univie.ac.at',
        passwordHash: bcrypt.hashSync('password123', 10),
        role: 'student',
        university: 'University of Vienna (Computer Science)',
        phone: '+43 676 1234567',
        bio: 'Master student in Computer Science. Quiet, tidy, non-smoker.',
        verified: true,
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=250&q=80',
        status: 'active'
      },
      {
        id: 'usr_student_2',
        username: 'sophie',
        name: 'Sophie Mayer',
        email: 'sophie.mayer@wu.ac.at',
        passwordHash: bcrypt.hashSync('password123', 10),
        role: 'student',
        university: 'WU Vienna University of Economics',
        phone: '+43 664 9876543',
        bio: 'BSc Business Administration, 3rd semester. Tenant at Campus WU Studio.',
        verified: true,
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=250&q=80',
        status: 'active'
      },
      {
        id: 'usr_student_3',
        username: 'elena',
        name: 'Elena Rossi',
        email: 'elena.rossi@medunigraz.at',
        passwordHash: bcrypt.hashSync('password123', 10),
        role: 'student',
        university: 'Medical University of Graz (Human Medicine)',
        phone: '+43 660 3344556',
        bio: '4th year medical student at MedUni Graz. Respectful, quiet, loves cooking Italian dishes.',
        verified: true,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
        status: 'active'
      },
      {
        id: 'usr_student_4',
        username: 'david',
        name: 'David Koch',
        email: 'david.koch@student.tugraz.at',
        passwordHash: bcrypt.hashSync('password123', 10),
        role: 'student',
        university: 'TU Graz (Mechanical Engineering & Robotics)',
        phone: '+43 676 9988771',
        bio: 'Passionate mechanical engineering student at TU Graz Inffeldgasse. Enjoys bouldering and cycling along the Mur.',
        verified: true,
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
        status: 'active'
      },
      {
        id: 'usr_student_5',
        username: 'clara',
        name: 'Clara Eder',
        email: 'clara.eder@boku.ac.at',
        passwordHash: bcrypt.hashSync('password123', 10),
        role: 'student',
        university: 'BOKU Vienna (Environmental & Bio-Resource Management)',
        phone: '+43 699 1122334',
        bio: 'BOKU Master student passionate about sustainability, urban gardening, and hiking in the Vienna Woods.',
        verified: true,
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=250&q=80',
        status: 'active'
      },
      {
        id: 'usr_student_6',
        username: 'moritz',
        name: 'Moritz Leitner',
        email: 'm.leitner@jku.at',
        passwordHash: bcrypt.hashSync('password123', 10),
        role: 'student',
        university: 'Johannes Kepler University Linz (Artificial Intelligence)',
        phone: '+43 650 4455667',
        bio: 'AI Master student at JKU Linz. Clean, reliable, and active runner along the Danube.',
        verified: true,
        avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=250&q=80',
        status: 'active'
      },
      {
        id: 'usr_student_7',
        username: 'amina',
        name: 'Amina Al-Mansoor',
        email: 'amina.mansoor@kug.ac.at',
        passwordHash: bcrypt.hashSync('password123', 10),
        role: 'student',
        university: 'University of Music and Performing Arts Graz (KUG)',
        phone: '+43 680 7766554',
        bio: 'Erasmus master student studying classical piano at KUG. Quiet and disciplined, practices in university acoustic rooms.',
        verified: true,
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=250&q=80',
        status: 'active'
      }
    ];
  }

  /**
   * Generates authentic student accommodations across Vienna, Graz, Linz, and Salzburg
   */
  getListingsData() {
    return [
      {
        id: 'listing_1',
        landlordId: 'usr_landlord_1',
        title: 'Modern Single Studio next to Campus WU Vienna',
        description: 'Fully furnished studio apartment (22m²) with private bathroom, kitchenette, and 1 Gbit/s fiber WiFi. In building: gym, cinema lounge, and rooftop terrace.',
        priceMonthly: 495,
        deposit: 990,
        allInclusive: true,
        city: 'Wien',
        district: '1020 Leopoldstadt',
        address: 'Welthandelsplatz 4, 1020 Vienna',
        universityNearby: 'WU Vienna Campus (3 min walk)',
        roomType: 'Single Studio Apartment',
        sizeSqm: 22,
        availableFrom: '2026-11-01',
        rentedUntil: '2027-02-28',
        contractPeriod: 'Semester (6 Months)',
        totalUnits: 8,
        availableUnits: 3,
        rentalSchedule: [
          { from: '2026-10-01', to: '2026-10-31', status: 'rented', label: 'October occupied (5 units leased)' },
          { from: '2026-11-01', to: '2027-06-30', status: 'available', label: '3 Studios available from Nov 1, 2026' },
          { from: '2027-03-01', to: '2027-06-30', status: 'available', label: 'Summer Semester 2027 (Vacant)' }
        ],
        units: [
          { unitId: 'u101', unitNumber: 'Studio 101', floor: '1st Floor', status: 'rented', tenantName: 'Sophie M.', rentedFrom: '2026-10-01', rentedUntil: '2027-02-28', contractPeriod: '5 Months (Winter Semester)', availableFromNext: '2027-03-01' },
          { unitId: 'u102', unitNumber: 'Studio 102', floor: '1st Floor', status: 'rented', tenantName: 'Lukas W.', rentedFrom: '2026-10-01', rentedUntil: '2027-09-30', contractPeriod: '12 Months (Full Academic Year)', availableFromNext: '2027-10-01' },
          { unitId: 'u103', unitNumber: 'Studio 103', floor: '1st Floor', status: 'rented', tenantName: 'David K.', rentedFrom: '2026-10-01', rentedUntil: '2027-02-28', contractPeriod: '5 Months (Winter Semester)', availableFromNext: '2027-03-01' },
          { unitId: 'u104', unitNumber: 'Studio 104', floor: '2nd Floor', status: 'rented', tenantName: 'Elena P.', rentedFrom: '2026-10-01', rentedUntil: '2027-06-30', contractPeriod: '9 Months (WS + SS)', availableFromNext: '2027-07-01' },
          { unitId: 'u105', unitNumber: 'Studio 105', floor: '2nd Floor', status: 'rented', tenantName: 'Maximilian B.', rentedFrom: '2026-10-01', rentedUntil: '2027-02-28', contractPeriod: '5 Months (Winter Semester)', availableFromNext: '2027-03-01' },
          { unitId: 'u106', unitNumber: 'Studio 106', floor: '2nd Floor', status: 'available', availableFrom: '2026-11-01', contractPeriod: 'Flexible / Semester', availableFromNext: '2026-11-01' },
          { unitId: 'u107', unitNumber: 'Studio 107', floor: '3rd Floor', status: 'available', availableFrom: '2026-11-01', contractPeriod: 'Flexible / Semester', availableFromNext: '2026-11-01' },
          { unitId: 'u108', unitNumber: 'Studio 108', floor: '3rd Floor (Rooftop View)', status: 'available', availableFrom: '2026-10-23', contractPeriod: 'Flexible / Immediate', availableFromNext: 'Immediately' }
        ],
        isAvailable: true,
        verified: true,
        badgeText: 'Top Pick WU',
        images: [
          'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80'
        ],
        features: ['Private Kitchen', 'Private Bathroom', 'Gym included', 'High-Speed WiFi', 'Laundry in house']
      },
      {
        id: 'listing_2',
        landlordId: 'usr_landlord_1',
        title: 'Bright Room in 2-Person Flat near TU Vienna Karlsplatz',
        description: 'Sunny, cozy room (18m²) in a 2-person student flat. Shared modern kitchen and bathroom. Only 7 minutes walk to the main TU Vienna building.',
        priceMonthly: 420,
        deposit: 840,
        allInclusive: true,
        city: 'Wien',
        district: '1040 Wieden',
        address: 'Favoritenstraße 18, 1040 Vienna',
        universityNearby: 'TU Vienna Karlsplatz (7 min walk)',
        roomType: 'Shared Flat (WG)',
        sizeSqm: 18,
        availableFrom: '2026-11-15',
        rentedUntil: '2027-09-30',
        contractPeriod: '12 Months Academic Year',
        totalUnits: 2,
        availableUnits: 1,
        rentalSchedule: [
          { from: '2026-10-01', to: '2027-09-30', status: 'rented', label: 'Room 1 occupied until Sep 30, 2027' },
          { from: '2026-11-15', to: '2027-09-30', status: 'available', label: 'Room 2 available from Nov 15, 2026' }
        ],
        units: [
          { unitId: 'wg_1', unitNumber: 'Room 1 (Courtyard View)', floor: '2nd Floor', status: 'rented', tenantName: 'Anna S.', rentedFrom: '2026-10-01', rentedUntil: '2027-09-30', contractPeriod: '12 Months (Full Academic Year)', availableFromNext: '2027-10-01' },
          { unitId: 'wg_2', unitNumber: 'Room 2 (Balcony Access)', floor: '2nd Floor', status: 'available', availableFrom: '2026-11-15', contractPeriod: 'Flexible / Semester', availableFromNext: '2026-11-15' }
        ],
        isAvailable: true,
        verified: true,
        badgeText: 'TU Campus Proximity',
        images: [
          'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80'
        ],
        features: ['Furnished', 'Balcony Access', 'U1/U4 Karlsplatz', 'Study Room']
      },
      {
        id: 'listing_3',
        landlordId: 'usr_landlord_2',
        title: 'Subsidized Single Room in Graz Student Residence',
        description: 'Completely renovated student dormitory right in the university district of Graz. Private shower/toilet, quiet study library, and garden.',
        priceMonthly: 360,
        deposit: 500,
        allInclusive: true,
        city: 'Graz',
        district: '8010 Geidorf',
        address: 'Halbärthgasse 12, 8010 Graz',
        universityNearby: 'University of Graz & MedUni (4 min)',
        roomType: 'Dorm Single Room',
        sizeSqm: 16,
        availableFrom: '2027-03-01',
        rentedUntil: '2027-02-28',
        contractPeriod: 'Semester (Min. 5 Months)',
        totalUnits: 12,
        availableUnits: 0,
        rentalSchedule: [
          { from: '2026-10-01', to: '2027-02-28', status: 'rented', label: 'All 12 rooms fully occupied until Feb 28, 2027' },
          { from: '2027-03-01', to: '2027-06-30', status: 'available', label: 'Available for Summer Semester (Mar 1, 2027)' }
        ],
        units: Array.from({ length: 12 }, (_, i) => ({
          unitId: `sub_room_${i + 1}`,
          unitNumber: `Dorm Room ${101 + i}`,
          floor: `${Math.floor(i / 4) + 1}st Floor`,
          status: 'rented',
          tenantName: `Tenant #${i + 1}`,
          rentedFrom: '2026-10-01',
          rentedUntil: '2027-02-28',
          contractPeriod: '5 Months (Winter Semester)',
          availableFromNext: '2027-03-01'
        })),
        isAvailable: false,
        verified: true,
        badgeText: 'Foundation Rate',
        images: [
          'https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=800&q=80'
        ],
        features: ['Subsidized', 'Garden & BBQ', 'Music Rehearsal Room', 'High-Speed Internet']
      },
      {
        id: 'listing_4',
        landlordId: 'usr_landlord_4',
        title: 'Greenbox Mitte Designer Studio with Balcony & Mur View',
        description: 'Super stylish single apartment with private kitchenette, floor-to-ceiling balcony windows, underfloor heating, and high-speed Wi-Fi. In the building: bouldering wall, gym, sky terrace, and co-working zone.',
        priceMonthly: 445,
        deposit: 890,
        allInclusive: true,
        city: 'Graz',
        district: '8020 Gries',
        address: 'Grenadiergasse 14, 8020 Graz',
        universityNearby: 'FH Joanneum & TU Graz Alte Technik (Direct Tram 1/7)',
        roomType: 'Single Studio Apartment',
        sizeSqm: 21,
        availableFrom: '2026-11-01',
        rentedUntil: '2027-09-30',
        contractPeriod: 'Semester (6 Months)',
        totalUnits: 6,
        availableUnits: 2,
        rentalSchedule: [
          { from: '2026-10-01', to: '2026-10-31', status: 'rented', label: '4 Units rented in October' },
          { from: '2026-11-01', to: '2027-09-30', status: 'available', label: '2 Studios vacant from Nov 1, 2026' }
        ],
        units: [
          { unitId: 'gb_101', unitNumber: 'Studio 101', floor: '1st Floor', status: 'rented', tenantName: 'Elena Rossi', rentedFrom: '2026-10-01', rentedUntil: '2027-09-30', contractPeriod: '12 Months', availableFromNext: '2027-10-01' },
          { unitId: 'gb_102', unitNumber: 'Studio 102', floor: '1st Floor', status: 'rented', tenantName: 'Florian W.', rentedFrom: '2026-10-01', rentedUntil: '2027-02-28', contractPeriod: 'Winter Semester', availableFromNext: '2027-03-01' },
          { unitId: 'gb_103', unitNumber: 'Studio 103', floor: '2nd Floor', status: 'rented', tenantName: 'Sarah K.', rentedFrom: '2026-10-01', rentedUntil: '2027-09-30', contractPeriod: '12 Months', availableFromNext: '2027-10-01' },
          { unitId: 'gb_104', unitNumber: 'Studio 104', floor: '2nd Floor', status: 'rented', tenantName: 'Patrick H.', rentedFrom: '2026-10-01', rentedUntil: '2027-06-30', contractPeriod: 'Full Year', availableFromNext: '2027-07-01' },
          { unitId: 'gb_105', unitNumber: 'Studio 105 (Mur View)', floor: '3rd Floor', status: 'available', availableFrom: '2026-11-01', contractPeriod: 'Flexible / Semester', availableFromNext: '2026-11-01' },
          { unitId: 'gb_106', unitNumber: 'Studio 106 (Sky Terrace)', floor: '3rd Floor', status: 'available', availableFrom: '2026-11-01', contractPeriod: 'Flexible / Semester', availableFromNext: '2026-11-01' }
        ],
        isAvailable: true,
        verified: true,
        badgeText: 'Eco Living Graz',
        images: [
          'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80'
        ],
        features: ['Balcony included', 'Bouldering Wall', 'Gym & Sauna', 'Solar Rooftop', 'Bike Storage']
      },
      {
        id: 'listing_5',
        landlordId: 'usr_landlord_3',
        title: 'STUWO Premium Studio near BOKU & Türkenschanzpark',
        description: 'Idyllic, quiet single studio directly adjacent to Türkenschanzpark and BOKU Vienna. Modern induction kitchenette, private bathroom, wellness area with sauna, music rehearsal room, and underground bike cellar.',
        priceMonthly: 530,
        deposit: 1060,
        allInclusive: true,
        city: 'Wien',
        district: '1180 Währing',
        address: 'Dänenstraße 4, 1180 Vienna',
        universityNearby: 'BOKU Türkenschanze (4 min walk)',
        roomType: 'Single Studio Apartment',
        sizeSqm: 23,
        availableFrom: '2026-11-01',
        rentedUntil: '2027-06-30',
        contractPeriod: 'Academic Year (10-12 Months)',
        totalUnits: 10,
        availableUnits: 4,
        rentalSchedule: [
          { from: '2026-10-01', to: '2026-10-31', status: 'rented', label: '6 Studios occupied for Winter Semester' },
          { from: '2026-11-01', to: '2027-06-30', status: 'available', label: '4 Premium Studios available from Nov 1, 2026' }
        ],
        units: [
          { unitId: 'stuwo_w1', unitNumber: 'Studio A101', floor: '1st Floor', status: 'rented', tenantName: 'Clara Eder', rentedFrom: '2026-10-01', rentedUntil: '2027-06-30', contractPeriod: 'Academic Year', availableFromNext: '2027-07-01' },
          { unitId: 'stuwo_w2', unitNumber: 'Studio A102', floor: '1st Floor', status: 'rented', tenantName: 'Janis M.', rentedFrom: '2026-10-01', rentedUntil: '2027-02-28', contractPeriod: 'Semester', availableFromNext: '2027-03-01' },
          { unitId: 'stuwo_w3', unitNumber: 'Studio A103', floor: '1st Floor', status: 'rented', tenantName: 'Laura B.', rentedFrom: '2026-10-01', rentedUntil: '2027-06-30', contractPeriod: 'Academic Year', availableFromNext: '2027-07-01' },
          { unitId: 'stuwo_w4', unitNumber: 'Studio A201', floor: '2nd Floor', status: 'rented', tenantName: 'Felix T.', rentedFrom: '2026-10-01', rentedUntil: '2027-09-30', contractPeriod: '12 Months', availableFromNext: '2027-10-01' },
          { unitId: 'stuwo_w5', unitNumber: 'Studio A202', floor: '2nd Floor', status: 'rented', tenantName: 'Hannah S.', rentedFrom: '2026-10-01', rentedUntil: '2027-06-30', contractPeriod: 'Academic Year', availableFromNext: '2027-07-01' },
          { unitId: 'stuwo_w6', unitNumber: 'Studio A203', floor: '2nd Floor', status: 'rented', tenantName: 'Moritz P.', rentedFrom: '2026-10-01', rentedUntil: '2027-02-28', contractPeriod: 'Winter Semester', availableFromNext: '2027-03-01' },
          { unitId: 'stuwo_w7', unitNumber: 'Studio A301', floor: '3rd Floor', status: 'available', availableFrom: '2026-11-01', contractPeriod: 'Flexible / Semester', availableFromNext: '2026-11-01' },
          { unitId: 'stuwo_w8', unitNumber: 'Studio A302', floor: '3rd Floor', status: 'available', availableFrom: '2026-11-01', contractPeriod: 'Flexible / Semester', availableFromNext: '2026-11-01' },
          { unitId: 'stuwo_w9', unitNumber: 'Studio A303', floor: '3rd Floor', status: 'available', availableFrom: '2026-11-01', contractPeriod: 'Flexible / Semester', availableFromNext: '2026-11-01' },
          { unitId: 'stuwo_w10', unitNumber: 'Studio A304 (Park View)', floor: '3rd Floor', status: 'available', availableFrom: '2026-10-23', contractPeriod: 'Flexible / Immediate', availableFromNext: 'Immediately' }
        ],
        isAvailable: true,
        verified: true,
        badgeText: 'STUWO Quality Seal',
        images: [
          'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1540518614846-7ede433c4550?auto=format&fit=crop&w=800&q=80'
        ],
        features: ['Private Bathroom & Kitchen', 'Sauna & Wellness', 'Gym', 'Park adjacent', 'Underground Parking']
      },
      {
        id: 'listing_6',
        landlordId: 'usr_landlord_5',
        title: 'ÖJAB Historic Old-Town WG Room near Uni Wien Hauptuni',
        description: 'High-ceiling Viennese classical building room in a friendly 3-person flat share. Large community kitchen with dishwasher, washing machines, green inner courtyard, and super central Josefstadt vibes.',
        priceMonthly: 390,
        deposit: 700,
        allInclusive: true,
        city: 'Wien',
        district: '1080 Josefstadt',
        address: 'Albertgasse 35, 1080 Vienna',
        universityNearby: 'Uni Wien Hauptgebäude & Altes AKH Campus (8 min walk)',
        roomType: 'Shared Flat (WG)',
        sizeSqm: 17,
        availableFrom: '2026-11-01',
        rentedUntil: '2027-09-30',
        contractPeriod: '12 Months',
        totalUnits: 3,
        availableUnits: 1,
        rentalSchedule: [
          { from: '2026-10-01', to: '2027-09-30', status: 'rented', label: 'Rooms A & B rented for academic year' },
          { from: '2026-11-01', to: '2027-09-30', status: 'available', label: 'Room C available from Nov 1, 2026' }
        ],
        units: [
          { unitId: 'oe_1', unitNumber: 'Room A (Courtyard)', floor: '3rd Floor', status: 'rented', tenantName: 'Tobias G.', rentedFrom: '2026-10-01', rentedUntil: '2027-09-30', contractPeriod: '12 Months', availableFromNext: '2027-10-01' },
          { unitId: 'oe_2', unitNumber: 'Room B (Balcony)', floor: '3rd Floor', status: 'rented', tenantName: 'Theresa M.', rentedFrom: '2026-10-01', rentedUntil: '2027-09-30', contractPeriod: '12 Months', availableFromNext: '2027-10-01' },
          { unitId: 'oe_3', unitNumber: 'Room C (Bright South)', floor: '3rd Floor', status: 'available', availableFrom: '2026-11-01', contractPeriod: 'Flexible / Semester', availableFromNext: '2026-11-01' }
        ],
        isAvailable: true,
        verified: true,
        badgeText: 'Altbau Charm 1080',
        images: [
          'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80'
        ],
        features: ['Classical High Ceiling', 'Courtyard Garden', 'Tram 2 / 5 / 33', 'Dishwasher']
      },
      {
        id: 'listing_7',
        landlordId: 'usr_landlord_2',
        title: 'Leonhard Sunny Loft Studio near TU Graz Inffeldgasse',
        description: 'Spacious studio loft in a classical Styrian villa. Renovated wooden floors, modern kitchenette, quiet garden view. Highly popular among engineering and architecture students.',
        priceMonthly: 410,
        deposit: 800,
        allInclusive: true,
        city: 'Graz',
        district: '8010 St. Leonhard',
        address: 'Leonhardstraße 82, 8010 Graz',
        universityNearby: 'TU Graz Inffeldgasse & KUG (6 min bike)',
        roomType: 'Single Studio Apartment',
        sizeSqm: 20,
        availableFrom: '2026-11-15',
        rentedUntil: '2027-09-30',
        contractPeriod: 'Academic Year',
        totalUnits: 4,
        availableUnits: 2,
        rentalSchedule: [
          { from: '2026-10-01', to: '2027-09-30', status: 'rented', label: '2 Loft Studios occupied' },
          { from: '2026-11-15', to: '2027-09-30', status: 'available', label: '2 Lofts available from Nov 15, 2026' }
        ],
        units: [
          { unitId: 'leon_1', unitNumber: 'Loft 1', floor: 'Top Floor', status: 'rented', tenantName: 'David Koch', rentedFrom: '2026-10-01', rentedUntil: '2027-09-30', contractPeriod: 'Academic Year', availableFromNext: '2027-10-01' },
          { unitId: 'leon_2', unitNumber: 'Loft 2', floor: 'Top Floor', status: 'rented', tenantName: 'Simona V.', rentedFrom: '2026-10-01', rentedUntil: '2027-06-30', contractPeriod: 'Full Year', availableFromNext: '2027-07-01' },
          { unitId: 'leon_3', unitNumber: 'Loft 3 (Garden View)', floor: 'Top Floor', status: 'available', availableFrom: '2026-11-15', contractPeriod: 'Flexible / Semester', availableFromNext: '2026-11-15' },
          { unitId: 'leon_4', unitNumber: 'Loft 4 (Quiet Side)', floor: 'Top Floor', status: 'available', availableFrom: '2026-11-15', contractPeriod: 'Flexible / Semester', availableFromNext: '2026-11-15' }
        ],
        isAvailable: true,
        verified: true,
        badgeText: 'Villa Architecture',
        images: [
          'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80'
        ],
        features: ['Solid Wood Floor', 'Garden Access', 'Bicycle Workshop', 'Tram Line 7']
      },
      {
        id: 'listing_8',
        landlordId: 'usr_landlord_6',
        title: 'The Social Hub Boutique Room with Designer Workspace',
        description: 'Designer boutique room with King-size bed, ensuite bathroom, smart TV, access to gym, gaming lounge, Swapfiets e-bike included, and buzzing global student community.',
        priceMonthly: 650,
        deposit: 650,
        allInclusive: true,
        city: 'Wien',
        district: '1020 Leopoldstadt',
        address: 'Nordbahnstraße 47, 1020 Vienna',
        universityNearby: 'Praterstern Transit Hub (direct U1/U2 to Uni Wien & WU)',
        roomType: 'Single Studio Apartment',
        sizeSqm: 24,
        availableFrom: '2026-10-23',
        rentedUntil: '2027-06-30',
        contractPeriod: 'Flexible / Semester / Year',
        totalUnits: 8,
        availableUnits: 3,
        rentalSchedule: [
          { from: '2026-10-01', to: '2027-06-30', status: 'available', label: '3 Designer Suites available immediately' }
        ],
        units: [
          { unitId: 'tsh_201', unitNumber: 'Suite 201', floor: '2nd Floor', status: 'rented', tenantName: 'Alex C.', rentedFrom: '2026-10-01', rentedUntil: '2027-06-30', contractPeriod: 'Academic Year', availableFromNext: '2027-07-01' },
          { unitId: 'tsh_202', unitNumber: 'Suite 202', floor: '2nd Floor', status: 'rented', tenantName: 'Nathalie D.', rentedFrom: '2026-10-01', rentedUntil: '2027-02-28', contractPeriod: 'Winter Semester', availableFromNext: '2027-03-01' },
          { unitId: 'tsh_203', unitNumber: 'Suite 203', floor: '2nd Floor', status: 'rented', tenantName: 'Julian R.', rentedFrom: '2026-10-01', rentedUntil: '2027-09-30', contractPeriod: '12 Months', availableFromNext: '2027-10-01' },
          { unitId: 'tsh_204', unitNumber: 'Suite 204', floor: '2nd Floor', status: 'rented', tenantName: 'Chloe M.', rentedFrom: '2026-10-01', rentedUntil: '2027-06-30', contractPeriod: 'Academic Year', availableFromNext: '2027-07-01' },
          { unitId: 'tsh_205', unitNumber: 'Suite 205', floor: '2nd Floor', status: 'rented', tenantName: 'Matteo B.', rentedFrom: '2026-10-01', rentedUntil: '2027-02-28', contractPeriod: 'Winter Semester', availableFromNext: '2027-03-01' },
          { unitId: 'tsh_206', unitNumber: 'Suite 206', floor: '3rd Floor', status: 'available', availableFrom: '2026-10-23', contractPeriod: 'Flexible', availableFromNext: 'Immediately' },
          { unitId: 'tsh_207', unitNumber: 'Suite 207', floor: '3rd Floor', status: 'available', availableFrom: '2026-10-23', contractPeriod: 'Flexible', availableFromNext: 'Immediately' },
          { unitId: 'tsh_208', unitNumber: 'Suite 208', floor: '3rd Floor', status: 'available', availableFrom: '2026-10-23', contractPeriod: 'Flexible', availableFromNext: 'Immediately' }
        ],
        isAvailable: true,
        verified: true,
        badgeText: 'All-Inclusive Lifestyle',
        images: [
          'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80'
        ],
        features: ['E-Bike included', 'Designer Co-Working', 'Fitness & Yoga Studio', 'Bar & Cafe', 'Smart TV']
      },
      {
        id: 'listing_9',
        landlordId: 'usr_landlord_3',
        title: 'STUWO Danube Riverside Studio in Linz Science Park',
        description: 'Ultra-modern passive house student studio right next to JKU Science Park. Free fitness studio, underground parking, sauna, and rapid tram line 1 & 2 directly into Linz downtown.',
        priceMonthly: 435,
        deposit: 870,
        allInclusive: true,
        city: 'Linz',
        district: '4040 Urfahr',
        address: 'Altenberger Straße 69, 4040 Linz',
        universityNearby: 'Johannes Kepler University (JKU) Campus (5 min walk)',
        roomType: 'Single Studio Apartment',
        sizeSqm: 20,
        availableFrom: '2026-11-01',
        rentedUntil: '2027-06-30',
        contractPeriod: 'Academic Year',
        totalUnits: 6,
        availableUnits: 2,
        rentalSchedule: [
          { from: '2026-10-01', to: '2026-10-31', status: 'rented', label: '4 Studios leased' },
          { from: '2026-11-01', to: '2027-06-30', status: 'available', label: '2 Studios vacant from Nov 1, 2026' }
        ],
        units: [
          { unitId: 'linz_1', unitNumber: 'Studio L101', floor: '1st Floor', status: 'rented', tenantName: 'Moritz Leitner', rentedFrom: '2026-10-01', rentedUntil: '2027-06-30', contractPeriod: 'Academic Year', availableFromNext: '2027-07-01' },
          { unitId: 'linz_2', unitNumber: 'Studio L102', floor: '1st Floor', status: 'rented', tenantName: 'Christina E.', rentedFrom: '2026-10-01', rentedUntil: '2027-02-28', contractPeriod: 'Winter Semester', availableFromNext: '2027-03-01' },
          { unitId: 'linz_3', unitNumber: 'Studio L201', floor: '2nd Floor', status: 'rented', tenantName: 'Marco P.', rentedFrom: '2026-10-01', rentedUntil: '2027-06-30', contractPeriod: 'Academic Year', availableFromNext: '2027-07-01' },
          { unitId: 'linz_4', unitNumber: 'Studio L202', floor: '2nd Floor', status: 'rented', tenantName: 'Sarah B.', rentedFrom: '2026-10-01', rentedUntil: '2027-09-30', contractPeriod: '12 Months', availableFromNext: '2027-10-01' },
          { unitId: 'linz_5', unitNumber: 'Studio L301 (Pleschinger See View)', floor: '3rd Floor', status: 'available', availableFrom: '2026-11-01', contractPeriod: 'Flexible / Semester', availableFromNext: '2026-11-01' },
          { unitId: 'linz_6', unitNumber: 'Studio L302 (Campus View)', floor: '3rd Floor', status: 'available', availableFrom: '2026-11-01', contractPeriod: 'Flexible / Semester', availableFromNext: '2026-11-01' }
        ],
        isAvailable: true,
        verified: true,
        badgeText: 'JKU Science Hub',
        images: [
          'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80'
        ],
        features: ['Passive House Energy Standard', 'Sauna & Gym', 'Tram 1 & 2 directly at door', 'JKU Library 5 min']
      },
      {
        id: 'listing_10',
        landlordId: 'usr_landlord_4',
        title: 'Greenbox Cool City Sustainable Room in Graz Reininghaus',
        description: 'Located in Graz brand-new sustainable district Reininghaus. Wooden architecture, 100% renewable district heating, rooftop sundeck, communal chef kitchen, and high-speed fiber internet.',
        priceMonthly: 385,
        deposit: 750,
        allInclusive: true,
        city: 'Graz',
        district: '8020 Reininghaus',
        address: 'Reininghausstraße 13, 8020 Graz',
        universityNearby: 'FH Joanneum & Graz Hauptbahnhof (Direct Tram 4)',
        roomType: 'Dorm Single Room',
        sizeSqm: 19,
        availableFrom: '2026-11-01',
        rentedUntil: '2027-09-30',
        contractPeriod: 'Flexible / Semester',
        totalUnits: 8,
        availableUnits: 4,
        rentalSchedule: [
          { from: '2026-10-01', to: '2026-10-31', status: 'rented', label: '4 Rooms leased' },
          { from: '2026-11-01', to: '2027-09-30', status: 'available', label: '4 Rooms available from Nov 1, 2026' }
        ],
        units: [
          { unitId: 'rein_1', unitNumber: 'Room 101', floor: '1st Floor', status: 'rented', tenantName: 'Sebastian M.', rentedFrom: '2026-10-01', rentedUntil: '2027-09-30', contractPeriod: '12 Months', availableFromNext: '2027-10-01' },
          { unitId: 'rein_2', unitNumber: 'Room 102', floor: '1st Floor', status: 'rented', tenantName: 'Julia F.', rentedFrom: '2026-10-01', rentedUntil: '2027-02-28', contractPeriod: 'Winter Semester', availableFromNext: '2027-03-01' },
          { unitId: 'rein_3', unitNumber: 'Room 201', floor: '2nd Floor', status: 'rented', tenantName: 'Leon B.', rentedFrom: '2026-10-01', rentedUntil: '2027-06-30', contractPeriod: 'Academic Year', availableFromNext: '2027-07-01' },
          { unitId: 'rein_4', unitNumber: 'Room 202', floor: '2nd Floor', status: 'rented', tenantName: 'Fabian Z.', rentedFrom: '2026-10-01', rentedUntil: '2027-09-30', contractPeriod: '12 Months', availableFromNext: '2027-10-01' },
          { unitId: 'rein_5', unitNumber: 'Room 301', floor: '3rd Floor', status: 'available', availableFrom: '2026-11-01', contractPeriod: 'Semester', availableFromNext: '2026-11-01' },
          { unitId: 'rein_6', unitNumber: 'Room 302', floor: '3rd Floor', status: 'available', availableFrom: '2026-11-01', contractPeriod: 'Semester', availableFromNext: '2026-11-01' },
          { unitId: 'rein_7', unitNumber: 'Room 303', floor: '3rd Floor', status: 'available', availableFrom: '2026-11-01', contractPeriod: 'Semester', availableFromNext: '2026-11-01' },
          { unitId: 'rein_8', unitNumber: 'Room 304', floor: '3rd Floor', status: 'available', availableFrom: '2026-11-01', contractPeriod: 'Semester', availableFromNext: '2026-11-01' }
        ],
        isAvailable: true,
        verified: true,
        badgeText: 'Timber Architecture',
        images: [
          'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=800&q=80'
        ],
        features: ['100% Green Energy', 'Tram Line 4 direct', 'Modern Community Kitchen', 'Private Bathroom']
      },
      {
        id: 'listing_11',
        landlordId: 'usr_landlord_5',
        title: 'Modern Student Suite near Salzburg University Science Campus',
        description: 'Bright, quiet student room in Salzburg Itzling. Only 5 minutes walk to University of Salzburg (PLUS) Faculty of Computer Science & Chemistry. Fast S-Bahn directly into the baroque Old Town.',
        priceMonthly: 475,
        deposit: 950,
        allInclusive: true,
        city: 'Salzburg',
        district: '5020 Itzling',
        address: 'Jakob-Haringer-Straße 5, 5020 Salzburg',
        universityNearby: 'University of Salzburg (PLUS) Science Campus (5 min)',
        roomType: 'Dorm Single Room',
        sizeSqm: 20,
        availableFrom: '2026-11-01',
        rentedUntil: '2027-06-30',
        contractPeriod: 'Semester / Academic Year',
        totalUnits: 6,
        availableUnits: 2,
        rentalSchedule: [
          { from: '2026-10-01', to: '2026-10-31', status: 'rented', label: '4 Rooms leased' },
          { from: '2026-11-01', to: '2027-06-30', status: 'available', label: '2 Rooms available from Nov 1, 2026' }
        ],
        units: [
          { unitId: 'sb_1', unitNumber: 'Room 101', floor: '1st Floor', status: 'rented', tenantName: 'Daniel H.', rentedFrom: '2026-10-01', rentedUntil: '2027-06-30', contractPeriod: 'Academic Year', availableFromNext: '2027-07-01' },
          { unitId: 'sb_2', unitNumber: 'Room 102', floor: '1st Floor', status: 'rented', tenantName: 'Miriam W.', rentedFrom: '2026-10-01', rentedUntil: '2027-02-28', contractPeriod: 'Winter Semester', availableFromNext: '2027-03-01' },
          { unitId: 'sb_3', unitNumber: 'Room 201', floor: '2nd Floor', status: 'rented', tenantName: 'Benjamin S.', rentedFrom: '2026-10-01', rentedUntil: '2027-09-30', contractPeriod: '12 Months', availableFromNext: '2027-10-01' },
          { unitId: 'sb_4', unitNumber: 'Room 202', floor: '2nd Floor', status: 'rented', tenantName: 'Carla N.', rentedFrom: '2026-10-01', rentedUntil: '2027-06-30', contractPeriod: 'Academic Year', availableFromNext: '2027-07-01' },
          { unitId: 'sb_5', unitNumber: 'Room 301 (Festung View)', floor: '3rd Floor', status: 'available', availableFrom: '2026-11-01', contractPeriod: 'Semester', availableFromNext: '2026-11-01' },
          { unitId: 'sb_6', unitNumber: 'Room 302', floor: '3rd Floor', status: 'available', availableFrom: '2026-11-01', contractPeriod: 'Semester', availableFromNext: '2026-11-01' }
        ],
        isAvailable: true,
        verified: true,
        badgeText: 'Salzburg Tech Hub',
        images: [
          'https://images.unsplash.com/photo-1541123437800-1bb1317badc2?auto=format&fit=crop&w=800&q=80'
        ],
        features: ['Private Bathroom', 'High-Speed LAN', 'S-Bahn 3 min', 'Mountain View']
      }
    ];
  }

  /**
   * Syncs existing listings and inserts missing ones if database already has seed state
   */
  async syncExistingListings() {
    try {
      // 1. Ensure all landlords exist
      for (const landlordData of this.getLandlordsData()) {
        const existing = await User.findByPk(landlordData.id);
        if (!existing) {
          console.log(` Adding new landlord: ${landlordData.name}`);
          await User.create(landlordData);
        }
      }

      // 2. Ensure all students exist
      for (const studentData of this.getStudentsData()) {
        const existing = await User.findByPk(studentData.id);
        if (!existing) {
          console.log(` Adding new student: ${studentData.name}`);
          await User.create(studentData);
        }
      }

      // 3. Ensure all listings exist and have updated capacity/schedules
      for (const listingData of this.getListingsData()) {
        const existing = await Listing.findByPk(listingData.id);
        if (!existing) {
          console.log(` Adding new listing: ${listingData.title}`);
          await Listing.create(listingData);
        } else {
          await existing.update(listingData);
        }
      }

      // 4. Ensure demo applications exist
      await this.seedApplications();

      // 5. Ensure demo reviews exist
      await this.seedReviews();

      // 6. Ensure demo support tickets exist
      await this.seedSupportTickets();

      // 7. Ensure demo chat messages exist
      await this.seedChatMessages();
    } catch (err) {
      console.error('Error syncing existing listings & applications:', err.message);
    }
  }

  async seedApplications() {
    const apps = [
      {
        id: 'app_1',
        listingId: 'listing_1',
        studentId: 'usr_student_2',
        landlordId: 'usr_landlord_1',
        message: 'Hello Mr. Gruber, I am a 3rd semester student at WU and would love to accept this studio offer! Proof of financing is ready.',
        moveInDate: '2026-11-01',
        status: 'accepted',
        assignedUnitId: 'u101',
        assignedUnitNumber: 'Studio 101',
        leaseStartDate: '2026-10-01',
        leaseEndDate: '2027-02-28',
        contractPeriod: '5 Months (Winter Semester)',
        monthlyRent: 495,
        tenancyStatus: 'active'
      },
      {
        id: 'app_2',
        listingId: 'listing_2',
        studentId: 'usr_student_1',
        landlordId: 'usr_landlord_1',
        message: 'Dear Mr. Gruber, I am looking for a quiet room with fast internet starting November for my Master thesis work. Best regards, Lukas Weber.',
        moveInDate: '2026-11-15',
        status: 'accepted',
        assignedUnitId: 'wg_2',
        assignedUnitNumber: 'Room 2 (Balcony Access)',
        leaseStartDate: '2026-11-15',
        leaseEndDate: '2027-09-30',
        contractPeriod: '12 Months (Full Academic Year)',
        monthlyRent: 420,
        tenancyStatus: 'active'
      },
      {
        id: 'app_3',
        listingId: 'listing_4',
        studentId: 'usr_student_3',
        landlordId: 'usr_landlord_4',
        message: 'Good day Dipl.-Ing. Leitner! As a medical student at MedUni Graz, Greenbox Mitte is the perfect location for my hospital rotations. I would love to sign for Studio 101.',
        moveInDate: '2026-10-01',
        status: 'accepted',
        assignedUnitId: 'gb_101',
        assignedUnitNumber: 'Studio 101',
        leaseStartDate: '2026-10-01',
        leaseEndDate: '2027-09-30',
        contractPeriod: '12 Months',
        monthlyRent: 445,
        tenancyStatus: 'active'
      },
      {
        id: 'app_4',
        listingId: 'listing_7',
        studentId: 'usr_student_4',
        landlordId: 'usr_landlord_2',
        message: 'Dear Dr. Bauer, I am a TU Graz robotics master student and would be delighted to live in Loft 1 close to the Inffeldgasse campus.',
        moveInDate: '2026-10-01',
        status: 'accepted',
        assignedUnitId: 'leon_1',
        assignedUnitNumber: 'Loft 1',
        leaseStartDate: '2026-10-01',
        leaseEndDate: '2027-09-30',
        contractPeriod: 'Academic Year',
        monthlyRent: 410,
        tenancyStatus: 'active'
      },
      {
        id: 'app_5',
        listingId: 'listing_5',
        studentId: 'usr_student_5',
        landlordId: 'usr_landlord_3',
        message: 'Hello STUWO team! I am starting my Master thesis at BOKU Türkenschanze and would love to apply for Studio A304.',
        moveInDate: '2026-11-01',
        status: 'pending'
      },
      {
        id: 'app_6',
        listingId: 'listing_9',
        studentId: 'usr_student_6',
        landlordId: 'usr_landlord_3',
        message: 'Dear Mag. Kolar, I am studying Artificial Intelligence at JKU and am applying for a single studio in STUWO Linz starting November 1st.',
        moveInDate: '2026-11-01',
        status: 'accepted',
        assignedUnitId: 'linz_1',
        assignedUnitNumber: 'Studio L101',
        leaseStartDate: '2026-10-01',
        leaseEndDate: '2027-06-30',
        contractPeriod: 'Academic Year',
        monthlyRent: 435,
        tenancyStatus: 'active'
      },
      {
        id: 'app_7',
        listingId: 'listing_3',
        studentId: 'usr_student_7',
        landlordId: 'usr_landlord_2',
        message: 'Dear Dr. Bauer, as a music student at KUG I am looking for accommodation for the upcoming summer semester starting March 2027.',
        moveInDate: '2027-03-01',
        status: 'pending'
      }
    ];

    for (const app of apps) {
      const existing = await Application.findByPk(app.id);
      if (!existing) {
        await Application.create(app);
      } else {
        await existing.update(app);
      }
    }
  }

  async seedReviews() {
    const reviews = [
      {
        id: 'rev_1',
        listingId: 'listing_1',
        studentId: 'usr_student_2',
        rating: 5,
        cleanliness: 5,
        locationRating: 5,
        landlordRating: 5,
        comment: 'Fantastic accommodation! Extremely clean, the rooftop terrace is amazing, and it truly takes only 3 minutes to walk to the WU Library. Mr. Gruber is super helpful.'
      },
      {
        id: 'rev_2',
        listingId: 'listing_4',
        studentId: 'usr_student_3',
        rating: 5,
        cleanliness: 5,
        locationRating: 5,
        landlordRating: 5,
        comment: 'Living at Greenbox Graz Mitte has been the best decision! The bouldering gym and rooftop terrace are fantastic, and having a private balcony with a view of the Schlossberg is a dream.'
      },
      {
        id: 'rev_3',
        listingId: 'listing_7',
        studentId: 'usr_student_4',
        rating: 4.8,
        cleanliness: 5,
        locationRating: 5,
        landlordRating: 4.8,
        comment: 'Very quiet and atmospheric villa loft in St. Leonhard. The bicycle ride to TU Inffeldgasse takes under 6 minutes. Dr. Bauer manages everything with great care.'
      }
    ];

    for (const rev of reviews) {
      const existing = await Review.findByPk(rev.id);
      if (!existing) {
        await Review.create(rev);
      }
    }
  }

  async seedSupportTickets() {
    await SupportTicket.sync();
    const tickets = [
      {
        id: 'ticket_demo_1',
        ticketNumber: 'DM-SUP-10824',
        userId: 'usr_student_2',
        userName: 'Sophie Mayer',
        userEmail: 'sophie.mayer@wu.ac.at',
        userRole: 'student',
        category: 'Dorm Tenancy & Booking',
        priority: 'Normal',
        subject: 'Extension of lease for Summer Semester 2027',
        message: 'Hello Support Team! I currently live in Studio 101 at Campus WU. I would love to extend my contract for the summer semester 2027. Can you tell me if this is possible directly through DormMatch?',
        status: 'resolved',
        adminReply: 'Hello Sophie! We checked with Mr. Gruber from Campus Living Real Estate GmbH. Yes, your studio lease can be extended seamlessly for the summer semester directly through your dashboard. Mr. Gruber will send you the renewal schedule in January.',
        repliedAt: '2026-10-22T14:30:00.000Z',
        repliedBy: 'Lead System Administrator'
      },
      {
        id: 'ticket_demo_2',
        ticketNumber: 'DM-SUP-94812',
        userId: 'usr_student_1',
        userName: 'Lukas Weber',
        userEmail: 'lukas.student@univie.ac.at',
        userRole: 'student',
        category: 'Verification & Business Info',
        priority: 'High',
        subject: 'Question about student ID verification status',
        message: 'Dear DormMatch Support, I uploaded my University of Vienna enrollment certificate yesterday for room applications. How long does the verification check usually take?',
        status: 'open',
        adminReply: null
      },
      {
        id: 'ticket_demo_3',
        ticketNumber: 'DM-SUP-62189',
        userId: 'usr_landlord_1',
        userName: 'Campus Living Vienna (Mr. Gruber)',
        userEmail: 'gruber@campusliving-vienna.at',
        userRole: 'landlord',
        category: 'General Support',
        priority: 'Normal',
        subject: 'Tax exemption certificate for Austrian non-profit student housing',
        message: 'Good day! Where in our landlord company profile can we attach our updated Styrian / Vienna non-profit educational housing tax exemption document?',
        status: 'in_progress',
        adminReply: 'Hello Mr. Gruber, our compliance team has received your inquiry and is reviewing the Austrian non-profit housing documentation. We will activate the dedicated verification badge for your listings shortly.',
        repliedAt: '2026-10-23T08:15:00.000Z',
        repliedBy: 'Compliance & User Supervisor'
      },
      {
        id: 'ticket_demo_4',
        ticketNumber: 'DM-SUP-77341',
        userId: 'usr_student_3',
        userName: 'Elena Rossi',
        userEmail: 'elena.rossi@medunigraz.at',
        userRole: 'student',
        category: 'Dorm Tenancy & Booking',
        priority: 'Normal',
        subject: 'Keycard access to Greenbox Graz underground bike storage',
        message: 'Hi Support, I received my room key for Studio 101 yesterday, but the magnetic chip does not unlock the bicycle gate in the courtyard. Could you please sync my access chip?',
        status: 'resolved',
        adminReply: 'Hello Elena, we contacted Dipl.-Ing. Leitner at Greenbox Graz. Your RFID keycard has been activated for the bike cellar and gym turnstiles. You can use it right away!',
        repliedAt: '2026-10-25T11:20:00.000Z',
        repliedBy: 'Lead System Administrator'
      },
      {
        id: 'ticket_demo_5',
        ticketNumber: 'DM-SUP-83910',
        userId: 'usr_landlord_3',
        userName: 'STUWO Student Housing Austria (Mag. Stefan Kolar)',
        userEmail: 's.kolar@stuwo.at',
        userRole: 'landlord',
        category: 'Verification & Business Info',
        priority: 'High',
        subject: 'Bulk listing upload for new STUWO Science Park Linz Wing B',
        message: 'Dear DormMatch Administration, we are finishing construction of 20 additional single studios at JKU Science Park Linz. Can we arrange an automated listing import or verification walkthrough with your tech team?',
        status: 'open',
        adminReply: null
      },
      {
        id: 'ticket_demo_6',
        ticketNumber: 'DM-SUP-91045',
        userId: 'usr_student_5',
        userName: 'Clara Eder',
        userEmail: 'clara.eder@boku.ac.at',
        userRole: 'student',
        category: 'General Support',
        priority: 'Normal',
        subject: 'Question on BOKU semester lease starting dates',
        message: 'Hello team, do STUWO or ÖJAB accommodate flexible move-in dates around mid-November if our lab practical begins on November 15?',
        status: 'in_progress',
        adminReply: 'Hello Clara, yes, both STUWO Dänenstraße and ÖJAB Albertgasse offer pro-rated leases starting on the 15th of the month. We have notified Mag. Kolar about your pending application.',
        repliedAt: '2026-10-26T09:40:00.000Z',
        repliedBy: 'Content & Listing Moderator'
      }
    ];

    for (const t of tickets) {
      const existing = await SupportTicket.findByPk(t.id);
      if (!existing) {
        await SupportTicket.create(t);
      } else {
        await existing.update(t);
      }
    }
  }

  async seedChatMessages() {
    await ChatMessage.sync();
    const demoMessages = [
      {
        id: 'msg_demo_1',
        conversationId: 'conv_usr_landlord_1_usr_student_1_listing_2',
        senderId: 'usr_student_1',
        senderName: 'Lukas Weber',
        senderRole: 'student',
        senderAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=250&q=80',
        receiverId: 'usr_landlord_1',
        receiverName: 'Campus Living Vienna (Mr. Gruber)',
        receiverRole: 'landlord',
        listingId: 'listing_2',
        listingTitle: 'Bright Room in 2-Person Flat near TU Vienna Karlsplatz',
        message: 'Hello Mr. Gruber, I am interested in Room 2 for the upcoming semester. Is high-speed fiber internet and operating costs fully included in the monthly rent?',
        read: true,
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
      },
      {
        id: 'msg_demo_2',
        conversationId: 'conv_usr_landlord_1_usr_student_1_listing_2',
        senderId: 'usr_landlord_1',
        senderName: 'Campus Living Vienna (Mr. Gruber)',
        senderRole: 'landlord',
        senderAvatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=250&q=80',
        receiverId: 'usr_student_1',
        receiverName: 'Lukas Weber',
        receiverRole: 'student',
        listingId: 'listing_2',
        listingTitle: 'Bright Room in 2-Person Flat near TU Vienna Karlsplatz',
        message: 'Hello Lukas! Yes, 500 Mbit/s fiber internet, heating, electricity, and all building operating costs are 100% all-inclusive. You can move in starting November 15th.',
        read: true,
        createdAt: new Date(Date.now() - 3600000 * 20).toISOString()
      },
      {
        id: 'msg_demo_3',
        conversationId: 'conv_usr_landlord_1_usr_student_1_listing_2',
        senderId: 'usr_student_1',
        senderName: 'Lukas Weber',
        senderRole: 'student',
        senderAvatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=250&q=80',
        receiverId: 'usr_landlord_1',
        receiverName: 'Campus Living Vienna (Mr. Gruber)',
        receiverRole: 'landlord',
        listingId: 'listing_2',
        listingTitle: 'Bright Room in 2-Person Flat near TU Vienna Karlsplatz',
        message: 'That sounds perfect! I have submitted my formal application through DormMatch. When can we do the contract signing?',
        read: false,
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
      },
      {
        id: 'msg_demo_4',
        conversationId: 'conv_usr_landlord_4_usr_student_3_listing_4',
        senderId: 'usr_student_3',
        senderName: 'Elena Rossi',
        senderRole: 'student',
        senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
        receiverId: 'usr_landlord_4',
        receiverName: 'Greenbox Student Living Graz (Dipl.-Ing. Markus Leitner)',
        receiverRole: 'landlord',
        listingId: 'listing_4',
        listingTitle: 'Greenbox Mitte Designer Studio with Balcony & Mur View',
        message: 'Good morning Dipl.-Ing. Leitner, as a medical student at MedUni Graz I would like to know if the bouldering wall and fitness room are accessible on weekends as well?',
        read: true,
        createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
      },
      {
        id: 'msg_demo_5',
        conversationId: 'conv_usr_landlord_4_usr_student_3_listing_4',
        senderId: 'usr_landlord_4',
        senderName: 'Greenbox Student Living Graz (Dipl.-Ing. Markus Leitner)',
        senderRole: 'landlord',
        senderAvatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=250&q=80',
        receiverId: 'usr_student_3',
        receiverName: 'Elena Rossi',
        receiverRole: 'student',
        listingId: 'listing_4',
        listingTitle: 'Greenbox Mitte Designer Studio with Balcony & Mur View',
        message: 'Hello Elena, yes, all registered residents have 24/7 keycard access to both the fitness room and bouldering room! Let me know if you would like to arrange a viewing.',
        read: false,
        createdAt: new Date(Date.now() - 3600000 * 1).toISOString()
      }
    ];

    for (const msg of demoMessages) {
      const existing = await ChatMessage.findByPk(msg.id);
      if (!existing) {
        await ChatMessage.create(msg);
      }
    }
  }

  async seed(force = false) {
    console.log(` Syncing SQLite schema (force: ${force})...`);
    await this.models.sync({ force });
    await this.migrateSchema();

    const existingUsers = await User.count();
    if (existingUsers > 0 && !force) {
      console.log(' SQLite database already has data, verifying schema and syncing additional listings...');
      await this.syncExistingListings();
      return;
    }

    console.log(' Seeding 3 Admins, 6 Landlords, 7 Students, 11 Listings, Applications, and Tickets...');

    // 1. Admins
    await User.create({
      id: 'usr_admin_1',
      username: 'admin',
      name: 'Lead System Administrator',
      email: 'admin@dormmatch.at',
      passwordHash: bcrypt.hashSync('admin', 10),
      role: 'admin',
      company: 'DormMatch Platform HQ',
      phone: '+43 1 100200',
      bio: 'Primary system administrator with full supervision over portal, listings, and users.',
      verified: true,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
      status: 'active'
    });

    await User.create({
      id: 'usr_admin_2',
      username: 'moderator',
      name: 'Content & Listing Moderator',
      email: 'moderator@dormmatch.at',
      passwordHash: bcrypt.hashSync('admin', 10),
      role: 'admin',
      company: 'DormMatch Trust & Safety',
      phone: '+43 1 100201',
      bio: 'Moderates user submissions, verifies landlord credentials, and monitors listings.',
      verified: true,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
      status: 'active'
    });

    await User.create({
      id: 'usr_admin_3',
      username: 'supervisor',
      name: 'Compliance & User Supervisor',
      email: 'supervisor@dormmatch.at',
      passwordHash: bcrypt.hashSync('admin', 10),
      role: 'admin',
      company: 'DormMatch Compliance Division',
      phone: '+43 1 100202',
      bio: 'Oversees student applications, user complaints, and platform terms of service.',
      verified: true,
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
      status: 'active'
    });

    // 2. Landlords
    for (const landlord of this.getLandlordsData()) {
      await User.create(landlord);
    }

    // 3. Students
    for (const student of this.getStudentsData()) {
      await User.create(student);
    }

    // 4. Listings
    for (const listing of this.getListingsData()) {
      await Listing.create(listing);
    }

    // 5. Applications
    await this.seedApplications();

    // 6. Reviews
    await this.seedReviews();

    // 7. Support Tickets
    await this.seedSupportTickets();

    // 8. Chat Messages
    await this.seedChatMessages();

    console.log(' SQLite database seeding finished successfully.');
  }

  async reset() {
    await this.seed(true);
  }
}

module.exports = new DatabaseSeeder();
