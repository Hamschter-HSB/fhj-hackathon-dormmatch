const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DATA_DIR = path.join(__dirname, '../../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const LISTINGS_FILE = path.join(DATA_DIR, 'listings.json');
const APPLICATIONS_FILE = path.join(DATA_DIR, 'applications.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial seed users
const defaultUsers = [
  {
    id: 'user_student_1',
    name: 'Lukas Weber',
    email: 'lukas.student@univie.ac.at',
    passwordHash: bcrypt.hashSync('password123', 8),
    role: 'student',
    university: 'University of Vienna (Computer Science)',
    phone: '+43 676 1234567',
    bio: 'Master student in Computer Science. Quiet, tidy, non-smoker. Looking for a modern dorm room near Schottentor or Main Station.',
    verified: true,
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=250&q=80',
    createdAt: '2026-09-10T10:00:00.000Z'
  },
  {
    id: 'user_student_2',
    name: 'Sophie Mayer',
    email: 'sophie.mayer@wu.ac.at',
    passwordHash: bcrypt.hashSync('password123', 8),
    role: 'student',
    university: 'WU Vienna University of Economics and Business',
    phone: '+43 664 9876543',
    bio: 'BSc Business Administration, 3rd semester. Looking for a shared flat room or studio in 2nd district within cycling distance to Campus WU.',
    verified: true,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=250&q=80',
    createdAt: '2026-09-18T14:30:00.000Z'
  },
  {
    id: 'user_student_3',
    name: 'Florian Kern',
    email: 'florian.kern@student.tugraz.at',
    passwordHash: bcrypt.hashSync('password123', 8),
    role: 'student',
    university: 'TU Graz (Mechanical Engineering)',
    phone: '+43 650 3344556',
    bio: 'Engineering student, passionate cook and road cyclist. Looking for a friendly student community.',
    verified: false,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
    createdAt: '2026-10-01T09:15:00.000Z'
  },
  {
    id: 'user_landlord_1',
    name: 'Campus Living Vienna (Mr. Gruber)',
    email: 'gruber@campusliving-vienna.at',
    passwordHash: bcrypt.hashSync('password123', 8),
    role: 'landlord',
    company: 'Campus Living Real Estate GmbH',
    university: 'Partner of WU Vienna & TU Vienna',
    phone: '+43 1 5051234',
    bio: 'Manager of modern student residences in the 2nd and 10th districts. Fully furnished, transparent all-inclusive rent with no hidden fees.',
    verified: true,
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=250&q=80',
    rating: 4.9,
    totalListings: 8,
    createdAt: '2026-08-01T08:00:00.000Z'
  },
  {
    id: 'user_landlord_2',
    name: 'Dr. Helene Bauer (Mozart Residence Graz)',
    email: 'h.bauer@mozart-dorm-graz.at',
    passwordHash: bcrypt.hashSync('password123', 8),
    role: 'landlord',
    company: 'Styrian Student Housing Foundation',
    university: 'Near Uni Graz & MedUni Graz',
    phone: '+43 316 889900',
    bio: 'Subsidized & verified student housing combining historic and modern architecture. Features practice music rooms and study lounges.',
    verified: true,
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
    rating: 4.8,
    totalListings: 4,
    createdAt: '2026-08-15T11:20:00.000Z'
  },
  {
    id: 'user_landlord_3',
    name: 'Urban Green Dorms Salzburg',
    email: 'kontakt@urbangreen-salzburg.at',
    passwordHash: bcrypt.hashSync('password123', 8),
    role: 'landlord',
    company: 'Urban Green Living Salzburg',
    university: 'Paris Lodron University of Salzburg',
    phone: '+43 662 445566',
    bio: 'Eco-friendly low-energy studios for university students with rooftop terrace, fitness gym, and co-working areas.',
    verified: true,
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=250&q=80',
    rating: 4.7,
    totalListings: 3,
    createdAt: '2026-09-05T16:45:00.000Z'
  }
];

// Initial seed listings (Facebook Marketplace Style)
const defaultListings = [
  {
    id: 'listing_1',
    landlordId: 'user_landlord_1',
    landlordName: 'Campus Living Vienna (Mr. Gruber)',
    landlordAvatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=250&q=80',
    landlordRating: 4.9,
    title: 'Modern Single Studio next to Campus WU Vienna',
    description: 'Fully furnished studio apartment (22m²) with private bathroom, kitchenette with stove & fridge, ergonomic study desk, and 1 Gbit/s fiber optic WiFi. In building: gym, cinema lounge, and rooftop terrace.',
    priceMonthly: 495,
    deposit: 990,
    allInclusive: true,
    city: 'Wien',
    district: '1020 Leopoldstadt',
    address: 'Welthandelsplatz 4, 1020 Vienna',
    universityNearby: 'WU Vienna Campus (3 min walk)',
    roomType: 'Einzelapartment',
    sizeSqm: 22,
    availableFrom: '2026-11-01',
    isAvailable: true,
    verified: true,
    badgeText: 'Top Pick WU',
    images: [
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80'
    ],
    features: ['Private Kitchen', 'Private Bathroom', 'Gym included', 'High-Speed WiFi', 'Laundry in house', 'Bike Storage'],
    createdAt: '2026-09-20T10:00:00.000Z'
  },
  {
    id: 'listing_2',
    landlordId: 'user_landlord_1',
    landlordName: 'Campus Living Vienna (Mr. Gruber)',
    landlordAvatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=250&q=80',
    landlordRating: 4.9,
    title: 'Bright Room in 2-Person Flat near TU Vienna Karlsplatz',
    description: 'Sunny, cozy room (18m²) in a 2-person student flat. Shared modern kitchen and bathroom with only one other TU student. Only 7 minutes walk to the main TU Vienna building.',
    priceMonthly: 420,
    deposit: 840,
    allInclusive: true,
    city: 'Wien',
    district: '1040 Wieden',
    address: 'Favoritenstraße 18, 1040 Vienna',
    universityNearby: 'TU Vienna Karlsplatz (7 min walk)',
    roomType: 'WG-Zimmer',
    sizeSqm: 18,
    availableFrom: '2026-11-15',
    isAvailable: true,
    verified: true,
    badgeText: 'TU Campus Proximity',
    images: [
      'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80'
    ],
    features: ['Furnished', 'Balcony Access', 'U1/U4 Karlsplatz', 'Study Room', 'Elevator'],
    createdAt: '2026-09-25T11:00:00.000Z'
  },
  {
    id: 'listing_3',
    landlordId: 'user_landlord_2',
    landlordName: 'Dr. Helene Bauer (Mozart Residence Graz)',
    landlordAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
    landlordRating: 4.8,
    title: 'Subsidized Single Room in Graz Student Residence',
    description: 'Completely renovated student dormitory right in the university district of Graz. Private shower/toilet, soundproof windows, lovely community garden with BBQ, and quiet study library.',
    priceMonthly: 360,
    deposit: 500,
    allInclusive: true,
    city: 'Graz',
    district: '8010 Geidorf',
    address: 'Halbärthgasse 12, 8010 Graz',
    universityNearby: 'University of Graz & MedUni (4 min)',
    roomType: 'Einzelzimmer Wohnheim',
    sizeSqm: 16,
    availableFrom: '2026-10-25',
    isAvailable: true,
    verified: true,
    badgeText: 'Foundation Rate',
    images: [
      'https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=800&q=80'
    ],
    features: ['Subsidized', 'Garden & BBQ', 'Music Rehearsal Room', 'High-Speed Internet', 'Hallway Cleaning Service'],
    createdAt: '2026-09-28T14:00:00.000Z'
  },
  {
    id: 'listing_4',
    landlordId: 'user_landlord_3',
    landlordName: 'Urban Green Dorms Salzburg',
    landlordAvatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=250&q=80',
    landlordRating: 4.7,
    title: 'Eco-Design Studio with Mountain View & Balcony in Salzburg',
    description: 'Modern eco-friendly passive house for students in Salzburg-Nonntal. Private south-facing balcony with mountain panorama, underfloor heating, boxspring bed, and kitchenette.',
    priceMonthly: 530,
    deposit: 1000,
    allInclusive: true,
    city: 'Salzburg',
    district: '5020 Nonntal',
    address: 'Hellbrunner Allee 7, 5020 Salzburg',
    universityNearby: 'Paris Lodron University of Salzburg (Nonntal)',
    roomType: 'Einzelapartment',
    sizeSqm: 25,
    availableFrom: '2026-11-01',
    isAvailable: true,
    verified: true,
    badgeText: 'Panorama View',
    images: [
      'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80'
    ],
    features: ['Balcony', 'Climate Neutral', 'Co-Working Lounge', 'Washing Machine in Studio', 'Bike Garage'],
    createdAt: '2026-10-02T16:00:00.000Z'
  },
  {
    id: 'listing_5',
    landlordId: 'user_landlord_1',
    landlordName: 'Campus Living Vienna (Mr. Gruber)',
    landlordAvatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=250&q=80',
    landlordRating: 4.9,
    title: 'Penthouse Room in 3-Person Flat at Vienna Central Station',
    description: 'Spacious room with private loggia on the 7th floor. Excellent public transit (U1, S-Bahn, regional trains). Overlooking the Sonnwendviertel park. Ideal for MedUni or Main Uni students.',
    priceMonthly: 470,
    deposit: 900,
    allInclusive: true,
    city: 'Wien',
    district: '1100 Favoriten',
    address: 'Gudrunstraße 22, 1100 Vienna',
    universityNearby: 'MedUni Vienna & Main Uni (12 min U1)',
    roomType: 'WG-Zimmer',
    sizeSqm: 20,
    availableFrom: '2026-12-01',
    isAvailable: false,
    verified: true,
    badgeText: 'Currently Rented',
    images: [
      'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=800&q=80'
    ],
    features: ['Loggia', 'Subway 2 min', 'Shared Kitchen', 'Dishwasher'],
    createdAt: '2026-09-15T09:00:00.000Z'
  }
];

// Seed Applications
const defaultApplications = [
  {
    id: 'app_1',
    listingId: 'listing_1',
    listingTitle: 'Modern Single Studio next to Campus WU Vienna',
    studentId: 'user_student_2',
    studentName: 'Sophie Mayer',
    studentEmail: 'sophie.mayer@wu.ac.at',
    studentUniversity: 'WU Vienna University of Economics',
    landlordId: 'user_landlord_1',
    message: 'Hello Mr. Gruber, I am a 3rd semester student at WU and would love to accept this studio offer! Proof of financing is ready.',
    moveInDate: '2026-11-01',
    status: 'accepted',
    createdAt: '2026-10-10T12:00:00.000Z'
  },
  {
    id: 'app_2',
    listingId: 'listing_2',
    listingTitle: 'Bright Room in 2-Person Flat near TU Vienna Karlsplatz',
    studentId: 'user_student_1',
    studentName: 'Lukas Weber',
    studentEmail: 'lukas.student@univie.ac.at',
    studentUniversity: 'University of Vienna (Computer Science)',
    landlordId: 'user_landlord_1',
    message: 'Dear Mr. Gruber, I am looking for a quiet room with fast internet starting November for my Master thesis work. Best regards, Lukas Weber.',
    moveInDate: '2026-11-15',
    status: 'pending',
    createdAt: '2026-10-12T15:30:00.000Z'
  }
];

// Helper functions to load/save JSON
function readData(filePath, fallbackData) {
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(content);
    }
  } catch (err) {
    console.error(`Error reading ${filePath}, falling back to defaults`, err);
  }
  writeData(filePath, fallbackData);
  return fallbackData;
}

function writeData(filePath, data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err);
  }
}

// In-memory instances backed by JSON
let users = defaultUsers;
let listings = defaultListings;
let applications = defaultApplications;

writeData(USERS_FILE, users);
writeData(LISTINGS_FILE, listings);
writeData(APPLICATIONS_FILE, applications);

const db = {
  // Users
  getUsers: () => users,
  getUserById: (id) => users.find((u) => u.id === id),
  getUserByEmail: (email) => users.find((u) => u.email.toLowerCase() === email.toLowerCase()),
  createUser: (userData) => {
    const newUser = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      createdAt: new Date().toISOString(),
      verified: userData.role === 'landlord' ? false : true,
      ...userData
    };
    users.push(newUser);
    writeData(USERS_FILE, users);
    return newUser;
  },
  updateUser: (id, updates) => {
    const index = users.findIndex((u) => u.id === id);
    if (index === -1) return null;
    users[index] = { ...users[index], ...updates, updatedAt: new Date().toISOString() };
    writeData(USERS_FILE, users);
    return users[index];
  },
  deleteUser: (id) => {
    const index = users.findIndex((u) => u.id === id);
    if (index === -1) return false;
    users.splice(index, 1);
    writeData(USERS_FILE, users);
    return true;
  },
  resetUsers: () => {
    users = [...defaultUsers];
    writeData(USERS_FILE, users);
    return users;
  },

  // Listings
  getListings: () => listings,
  getListingById: (id) => listings.find((l) => l.id === id),
  createListing: (listingData) => {
    const newListing = {
      id: `listing_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      createdAt: new Date().toISOString(),
      isAvailable: true,
      verified: true,
      ...listingData
    };
    listings.unshift(newListing);
    writeData(LISTINGS_FILE, listings);
    return newListing;
  },
  updateListing: (id, updates) => {
    const index = listings.findIndex((l) => l.id === id);
    if (index === -1) return null;
    listings[index] = { ...listings[index], ...updates };
    writeData(LISTINGS_FILE, listings);
    return listings[index];
  },
  deleteListing: (id) => {
    const index = listings.findIndex((l) => l.id === id);
    if (index === -1) return false;
    listings.splice(index, 1);
    writeData(LISTINGS_FILE, listings);
    return true;
  },

  // Applications
  getApplications: () => applications,
  createApplication: (appData) => {
    const newApp = {
      id: `app_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      createdAt: new Date().toISOString(),
      status: 'pending',
      ...appData
    };
    applications.unshift(newApp);
    writeData(APPLICATIONS_FILE, applications);
    return newApp;
  },
  updateApplicationStatus: (id, status) => {
    const app = applications.find((a) => a.id === id);
    if (!app) return null;
    app.status = status;
    writeData(APPLICATIONS_FILE, applications);
    return app;
  }
};

module.exports = db;
