const AuthService = require("../services/AuthService");

class AuthController {
  // POST /api/management/auth/login
  async login(req, res) {
    try {
      const { email, password } = req.body;
      const result = await AuthService.login(email, password);
      return res.status(200).json(result);
    } catch (error) {
      return res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Server error during login." });
    }
  }

  // GET /api/management/auth/me
  async getMe(req, res) {
    try {
      const admin = await AuthService.getCurrentAdmin(req.admin.id);
      return res.status(200).json({ admin });
    } catch (error) {
      return res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to fetch admin profile." });
    }
  }

  // POST /api/management/auth/invite
  async inviteAdmin(req, res) {
    try {
      const { first_name, last_name, email, password } = req.body;
      const newAdmin = await AuthService.inviteAdmin({
        first_name,
        last_name,
        email,
        password,
      });
      return res.status(201).json({
        message: "New admin account created successfully.",
        admin: newAdmin,
      });
    } catch (error) {
      return res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to invite admin." });
    }
  }

  // GET /api/management/auth/admins
  async listAdmins(req, res) {
    try {
      const admins = await AuthService.listAdmins();
      return res.status(200).json({ admins });
    } catch (error) {
      return res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to fetch admin list." });
    }
  }
}

module.exports = new AuthController();