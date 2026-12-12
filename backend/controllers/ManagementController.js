const ManagementService = require("../services/ManagementService");

class ManagementController {
  // 1. OVERVIEW & ANALYTICS

  // GET /api/management/overview
  async getOverview(req, res) {
    try {
      const overview = await ManagementService.getDashboardOverview();
      return res.status(200).json(overview);
    } catch (error) {
      return res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to load dashboard overview." });
    }
  }

  // GET /api/management/analytics
  async getAnalytics(req, res) {
    try {
      const analytics = await ManagementService.getChartsAnalytics();
      return res.status(200).json(analytics);
    } catch (error) {
      return res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to load analytics data." });
    }
  }

  // 2. COMPANY MANAGEMENT

  // GET /api/management/companies?status=PENDING&search=tech
  async getCompanies(req, res) {
    try {
      const { status, search } = req.query;
      const companies = await ManagementService.listCompanies({ status, search });
      return res.status(200).json({ companies });
    } catch (error) {
      return res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to fetch companies." });
    }
  }

  // GET /api/management/companies/:id
  async getCompanyDetails(req, res) {
    try {
      const company = await ManagementService.getCompanyDetails(req.params.id);
      return res.status(200).json({ company });
    } catch (error) {
      return res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to fetch company details." });
    }
  }

  // PATCH /api/management/companies/:id/approve
  async approveCompany(req, res) {
    try {
      const company = await ManagementService.approveCompany(req.params.id);
      return res.status(200).json({
        message: "Company approved successfully.",
        company,
      });
    } catch (error) {
      return res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to approve company." });
    }
  }

  // DELETE /api/management/companies/:id
  async deleteCompany(req, res) {
    try {
      const result = await ManagementService.deleteCompany(req.params.id);
      return res.status(200).json(result);
    } catch (error) {
      return res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to delete company." });
    }
  }

  // 3. STUDENT MANAGEMENT

  // GET /api/management/students?search=ali
  async getStudents(req, res) {
    try {
      const { search } = req.query;
      const students = await ManagementService.listStudents({ search });
      return res.status(200).json({ students });
    } catch (error) {
      return res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to fetch students." });
    }
  }

  // GET /api/management/students/:id
  async getStudentDetails(req, res) {
    try {
      const student = await ManagementService.getStudentDetails(req.params.id);
      return res.status(200).json({ student });
    } catch (error) {
      return res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to fetch student details." });
    }
  }

  // DELETE /api/management/students/:id
  async deleteStudent(req, res) {
    try {
      const result = await ManagementService.deleteStudent(req.params.id);
      return res.status(200).json(result);
    } catch (error) {
      return res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to delete student." });
    }
  }

  // 4. PLATFORM SETTINGS

  // GET /api/management/settings
  async getSettings(req, res) {
    try {
      const settings = await ManagementService.getPlatformSettings();
      return res.status(200).json({ settings });
    } catch (error) {
      return res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to load platform settings." });
    }
  }

  // PUT /api/management/settings
  async updateSettings(req, res) {
    try {
      const settings = await ManagementService.updatePlatformSettings(req.body, req.admin.id);
      return res.status(200).json({
        message: "Platform settings updated successfully.",
        settings,
      });
    } catch (error) {
      return res
        .status(error.statusCode || 500)
        .json({ message: error.message || "Failed to update platform settings." });
    }
  }
}

module.exports = new ManagementController();