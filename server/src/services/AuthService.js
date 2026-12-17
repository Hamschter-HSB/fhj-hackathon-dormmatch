const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/UserRepository');

const JWT_SECRET = process.env.JWT_SECRET || 'dormmatch_secret_super_key_2026';

/**
 * AuthService (OOP)
 * Business logic for user authentication, registration, tokens, and verification.
 */
class AuthService {
  constructor(userRepo = userRepository) {
    this.userRepo = userRepo;
  }

  generateToken(user) {
    return jwt.sign(
      {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        name: user.name
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
  }

  async register({
    name,
    username,
    email,
    password,
    role,
    university,
    company,
    businessRegNumber,
    taxId,
    businessAddress,
    phone,
    bio,
    avatar
  }) {
    if (!name || !email || !password || !role) {
      throw new Error('Name, email, password, and role are required.');
    }

    const normalizedRole = role.toLowerCase();
    if (!['student', 'landlord', 'admin'].includes(normalizedRole)) {
      throw new Error('Role must be "student", "landlord", or "admin".');
    }

    // Landlords must provide trade / business information
    if (normalizedRole === 'landlord') {
      if (!company && !businessRegNumber) {
        throw new Error('Landlords must provide commercial information (Company name or Business Registration / FN number).');
      }
    }

    const existingEmail = await this.userRepo.findByEmail(email);
    if (existingEmail) {
      throw new Error('A user with this email address already exists.');
    }

    const cleanUsername = username ? username.trim().toLowerCase() : email.split('@')[0].toLowerCase();
    const existingUsername = await this.userRepo.findByIdentifier(cleanUsername);
    if (existingUsername) {
      throw new Error('This username is already taken. Please choose another.');
    }

    const user = await this.userRepo.create({
      username: cleanUsername,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: '',
      role: normalizedRole,
      university: university || (normalizedRole === 'student' ? 'University of Vienna' : ''),
      company: company || (normalizedRole === 'landlord' ? 'Private Housing Operator' : ''),
      businessRegNumber: businessRegNumber || '',
      taxId: taxId || '',
      businessAddress: businessAddress || '',
      phone: phone || '',
      bio: bio || '',
      avatar: avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(cleanUsername)}`,
      verified: normalizedRole === 'admin' ? true : false // New landlords and students start pending verification
    });

    user.setPassword(password);
    await user.save();

    const token = this.generateToken(user);
    return { user: user.toSafeObject(), token };
  }

  async login(identifier, password, requestedRole) {
    if (!identifier || !password) {
      throw new Error('Please provide email/username and password.');
    }

    // Lookup by username or email
    const user = await this.userRepo.findByIdentifier(identifier);
    if (!user) {
      throw new Error('No user found with this email or username.');
    }

    if (user.status === 'suspended') {
      throw new Error('This account has been suspended by a platform administrator.');
    }

    const isValid = user.verifyPassword(password);
    if (!isValid) {
      throw new Error('Invalid password.');
    }

    if (requestedRole && user.role !== requestedRole) {
      throw new Error(
        `This account is registered as "${user.role.toUpperCase()}", not "${requestedRole.toUpperCase()}".`
      );
    }

    const token = this.generateToken(user);
    return { user: user.toSafeObject(), token };
  }

  async getCurrentUser(userId) {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new Error('User not found.');
    }
    return user.toSafeObject();
  }

  async updateProfile(userId, profileData) {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new Error('User not found.');
    }

    const allowedUpdates = {};
    if (profileData.name) allowedUpdates.name = profileData.name;
    if (profileData.phone !== undefined) allowedUpdates.phone = profileData.phone;
    if (profileData.bio !== undefined) allowedUpdates.bio = profileData.bio;
    if (profileData.university !== undefined) allowedUpdates.university = profileData.university;
    if (profileData.company !== undefined) allowedUpdates.company = profileData.company;
    if (profileData.businessRegNumber !== undefined) allowedUpdates.businessRegNumber = profileData.businessRegNumber;
    if (profileData.taxId !== undefined) allowedUpdates.taxId = profileData.taxId;
    if (profileData.businessAddress !== undefined) allowedUpdates.businessAddress = profileData.businessAddress;
    if (profileData.avatar !== undefined) allowedUpdates.avatar = profileData.avatar;

    const updated = await user.update(allowedUpdates);
    return updated.toSafeObject();
  }
}

module.exports = new AuthService();
