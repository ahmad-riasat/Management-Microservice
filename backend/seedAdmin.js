require("dotenv").config();
const bcrypt = require("bcryptjs");
const db = require("./config/db");
const { Management } = require("./models");

async function seedInitialAdmin() {
  try {
    await db.connect();

    const email = "admin@internhub.com";
    const existing = await Management.findOne({ email });

    if (existing) {
      console.log(`Admin already exists: ${email}`);
      process.exit(0);
    }

    const password_hash = await bcrypt.hash("admin@internhub", 10);

    await Management.create({
      first_name: "Super",
      last_name: "Admin",
      email,
      password_hash,
      role: "ADMIN",
    });

    console.log(" Initial Admin created successfully!");
    
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exit(1);
  }
}

seedInitialAdmin();