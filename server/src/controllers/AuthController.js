const authService = require('../services/AuthService');

/**
 * AuthController (OOP)
 * Handles HTTP requests for user authentication.
 */
class AuthController {
  constructor(service = authService) {
    this.authService = service;
  }

  register = async (req, res) => {
    try {
      const result = await this.authService.register(req.body);
      return res.status(201).json({
        success: true,
        message: `${result.user.role.toUpperCase()} registered successfully!`,
        token: result.token,
        user: result.user
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  };

  login = async (req, res) => {
    try {
      const { email, username, identifier, password, role } = req.body;
      const targetIdentifier = identifier || email || username;
      const result = await this.authService.login(targetIdentifier, password, role);
      return res.json({
        success: true,
        message: `Welcome back, ${result.user.name}!`,
        token: result.token,
        user: result.user
      });
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: error.message
      });
    }
  };

  getMe = async (req, res) => {
    try {
      const user = await this.authService.getCurrentUser(req.user.id);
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

  updateMe = async (req, res) => {
    try {
      const updatedUser = await this.authService.updateProfile(req.user.id, req.body);
      return res.json({
        success: true,
        message: 'Profile updated successfully.',
        user: updatedUser
      });
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
  };
}

module.exports = new AuthController();
