const express = require("express");
const router = express.Router();

const AuthController = require("../controllers/AuthController");
const ManagementController = require("../controllers/ManagementController");
const { verifyAdminToken } = require("../middleware/authMiddleware");

// 1. PUBLIC AUTH ROUTES (No token required)
router.post("/auth/login", (req, res) => AuthController.login(req, res));

// 2. PROTECTED ADMIN ROUTES (JWT required)
router.use(verifyAdminToken);

// Admin Profile & Team Management
router.get("/auth/me", (req, res) => AuthController.getMe(req, res));
router.post("/auth/invite", (req, res) => AuthController.inviteAdmin(req, res));
router.get("/auth/admins", (req, res) => AuthController.listAdmins(req, res));

// Dashboard Overview & Charts Analytics
router.get("/overview", (req, res) => ManagementController.getOverview(req, res));
router.get("/analytics", (req, res) => ManagementController.getAnalytics(req, res));

// Company Governance
router.get("/companies", (req, res) => ManagementController.getCompanies(req, res));
router.get("/companies/:id", (req, res) => ManagementController.getCompanyDetails(req, res));
router.patch("/companies/:id/approve", (req, res) => ManagementController.approveCompany(req, res));
router.delete("/companies/:id", (req, res) => ManagementController.deleteCompany(req, res));

// Student Directory
router.get("/students", (req, res) => ManagementController.getStudents(req, res));
router.get("/students/:id", (req, res) => ManagementController.getStudentDetails(req, res));
router.delete("/students/:id", (req, res) => ManagementController.deleteStudent(req, res));

// Platform Settings
router.get("/settings", (req, res) => ManagementController.getSettings(req, res));
router.put("/settings", (req, res) => ManagementController.updateSettings(req, res));

module.exports = router;