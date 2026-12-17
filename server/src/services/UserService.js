const userRepository = require('../repositories/UserRepository');

/**
 * UserService (OOP)
 * Business logic for user administration and CRUD operations.
 */
class UserService {
  constructor(userRepo = userRepository) {
    this.userRepo = userRepo;
  }

  async getAllUsers(filters = {}) {
    const users = await this.userRepo.findAll(filters);
    const stats = await this.userRepo.getStats();

    return {
      count: users.length,
      stats,
      users: users.map((u) => u.toSafeObject())
    };
  }

  async getUserById(id) {
    const user = await this.userRepo.findById(id);
    if (!user) {
      throw new Error('User not found.');
    }
    return user.toSafeObject();
  }

  async createUser(userData) {
    const { name, email, password, role, university, company, phone, bio, verified } = userData;

    if (!name || !email || !password || !role) {
      throw new Error('Name, email, password, and role are required.');
    }

    const existing = await this.userRepo.findByEmail(email);
    if (existing) {
      throw new Error('A user with this email address already exists.');
    }

    const user = await this.userRepo.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: '',
      role: role.toLowerCase(),
      university: university || '',
      company: company || '',
      phone: phone || '',
      bio: bio || '',
      verified: verified !== undefined ? Boolean(verified) : (role === 'student' || role === 'admin'),
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`
    });

    user.setPassword(password);
    await user.save();

    return user.toSafeObject();
  }

  async updateUser(id, updates) {
    const user = await this.userRepo.findById(id);
    if (!user) {
      throw new Error('User not found.');
    }

    const allowed = {};
    if (updates.name !== undefined) allowed.name = updates.name;
    if (updates.email !== undefined) allowed.email = updates.email.trim().toLowerCase();
    if (updates.role !== undefined) allowed.role = updates.role;
    if (updates.university !== undefined) allowed.university = updates.university;
    if (updates.company !== undefined) allowed.company = updates.company;
    if (updates.phone !== undefined) allowed.phone = updates.phone;
    if (updates.bio !== undefined) allowed.bio = updates.bio;
    if (updates.verified !== undefined) allowed.verified = Boolean(updates.verified);
    if (updates.avatar !== undefined) allowed.avatar = updates.avatar;

    if (updates.password) {
      user.setPassword(updates.password);
    }

    await user.update(allowed);
    return user.toSafeObject();
  }

  async toggleVerification(id) {
    const user = await this.userRepo.findById(id);
    if (!user) {
      throw new Error('User not found.');
    }
    user.verified = !user.verified;
    await user.save();
    return user.toSafeObject();
  }

  async deleteUser(id) {
    const success = await this.userRepo.delete(id);
    if (!success) {
      throw new Error('User not found.');
    }
    return true;
  }

  async getStats() {
    return await this.userRepo.getStats();
  }
}

module.exports = new UserService();
