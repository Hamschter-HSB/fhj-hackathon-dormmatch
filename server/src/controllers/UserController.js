const userService = require('../services/UserService');

/**
 * UserController (OOP)
 * Handles HTTP requests for user management and administration.
 */
class UserController {
  constructor(service = userService) {
    this.userService = service;
  }

  getAll = async (req, res) => {
    try {
      const { role, search, status } = req.query;
      const data = await this.userService.getAllUsers({ role, search, status });
      return res.json({
        success: true,
        count: data.count,
        stats: data.stats,
        users: data.users
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  };

  getById = async (req, res) => {
    try {
      const user = await this.userService.getUserById(req.params.id);
      return res.json({
        success: true,
        user
      });
    } catch (error) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
  };

  create = async (req, res) => {
    try {
      const user = await this.userService.createUser(req.body);
      return res.status(201).json({
        success: true,
        message: 'User created successfully via Sequelize REST API.',
        user
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  };

  update = async (req, res) => {
    try {
      const user = await this.userService.updateUser(req.params.id, req.body);
      return res.json({
        success: true,
        message: 'User updated successfully.',
        user
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  };

  toggleVerification = async (req, res) => {
    try {
      const user = await this.userService.toggleVerification(req.params.id);
      return res.json({
        success: true,
        message: `User ${user.name} verification status is now ${user.verified ? 'Verified' : 'Pending'}.`,
        user
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  };

  delete = async (req, res) => {
    try {
      await this.userService.deleteUser(req.params.id);
      return res.json({
        success: true,
        message: 'User deleted successfully from SQLite database.'
      });
    } catch (error) {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
  };

  getStats = async (req, res) => {
    try {
      const stats = await this.userService.getStats();
      return res.json({
        success: true,
        stats
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  };
}

module.exports = new UserController();
