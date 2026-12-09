const { Management } = require("../models");

class AdminRepository {
  async findByEmail(email) {
    return Management.findOne({ email: email.toLowerCase().trim() });
  }

  async findById(id) {
    return Management.findById(id).select("-password_hash");
  }

  async findAll() {
    return Management.find().select("-password_hash").sort({ created_at: -1 });
  }

  async createAdmin({ first_name, last_name, email, password_hash }) {
    const newAdmin = new Management({
      first_name,
      last_name,
      email: email.toLowerCase().trim(),
      password_hash,
    });
    return newAdmin.save();
  }
}

module.exports = new AdminRepository();