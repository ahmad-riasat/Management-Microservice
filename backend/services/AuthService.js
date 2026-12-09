const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const AdminRepository = require("../repositories/AdminRepository");

class AuthService {
  generateToken(admin) {
    return jwt.sign(
      {
        id: admin._id,
        email: admin.email,
        role: admin.role || "MANAGEMENT",
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );
  }

  async login(email, password) {
    if (!email || !password) {
      const err = new Error("Email and password are required.");
      err.statusCode = 400;
      throw err;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const admin = await AdminRepository.findByEmail(normalizedEmail);

    if (!admin) {
      const err = new Error("Invalid admin credentials.");
      err.statusCode = 401;
      throw err;
    }

    const isMatch = await bcrypt.compare(password, admin.password_hash);
    if (!isMatch) {
      const err = new Error("Invalid admin credentials.");
      err.statusCode = 401;
      throw err;
    }

    const token = this.generateToken(admin);

    return {
      token,
      admin: {
        id: admin._id,
        first_name: admin.first_name,
        last_name: admin.last_name,
        email: admin.email,
        role: admin.role || "MANAGEMENT",
        created_at: admin.created_at,
      },
    };
  }

  async getCurrentAdmin(adminId) {
    const admin = await AdminRepository.findById(adminId);
    if (!admin) {
      const err = new Error("Admin account not found.");
      err.statusCode = 404;
      throw err;
    }
    return admin;
  }

  async inviteAdmin({ first_name, last_name, email, password }) {
    if (!first_name || !last_name || !email || !password) {
      const err = new Error("First name, last name, email, and password are required.");
      err.statusCode = 400;
      throw err;
    }

    if (password.length < 6) {
      const err = new Error("Password must be at least 6 characters long.");
      err.statusCode = 400;
      throw err;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await AdminRepository.findByEmail(normalizedEmail);

    if (existing) {
      const err = new Error("An admin account with this email already exists.");
      err.statusCode = 409;
      throw err;
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const newAdmin = await AdminRepository.createAdmin({
      first_name: first_name.trim(),
      last_name: last_name.trim(),
      email: normalizedEmail,
      password_hash,
    });

    return {
      id: newAdmin._id,
      first_name: newAdmin.first_name,
      last_name: newAdmin.last_name,
      email: newAdmin.email,
      created_at: newAdmin.created_at,
    };
  }

  async listAdmins() {
    return AdminRepository.findAll();
  }
}

module.exports = new AuthService();