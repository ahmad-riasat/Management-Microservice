const CompanyRepository = require("../repositories/CompanyRepository");
const StudentRepository = require("../repositories/StudentRepository");
const AnalyticsRepository = require("../repositories/AnalyticsRepository");

class ManagementService {

  // 1. OVERVIEW & ANALYTICS
  async getDashboardOverview() {
    return AnalyticsRepository.getOverviewMetrics();
  }

  async getChartsAnalytics() {
    return AnalyticsRepository.getChartsData();
  }

  // 2. COMPANY VERIFICATION & GOVERNANCE
  async listCompanies({ status, search } = {})
   {
    let companies =
      status === "PENDING"
        ? await CompanyRepository.getPendingCompanies()
        : await CompanyRepository.getAllCompanies();

    if (status === "VERIFIED") {
      companies = companies.filter((c) => c.verified === true);
    }

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      companies = companies.filter(
        (c) =>
          (c.company_name && c.company_name.toLowerCase().includes(q)) ||
          (c.email && c.email.toLowerCase().includes(q)) ||
          (c.industry && c.industry.toLowerCase().includes(q))
      );
    }

    return companies;
  }

  async getCompanyDetails(companyId) {
    const company = await CompanyRepository.getCompanyDetails(companyId);
    if (!company) {
      const err = new Error("Company not found.");
      err.statusCode = 404;
      throw err;
    }
    return company;
  }

  async approveCompany(companyId) {
    const updated = await CompanyRepository.approveCompany(companyId);
    if (!updated) {
      const err = new Error("Company not found.");
      err.statusCode = 404;
      throw err;
    }
    return updated;
  }

  async deleteCompany(companyId) {
    const result = await CompanyRepository.deleteCompany(companyId);
    if (!result.deletedCompany) {
      const err = new Error("Company not found.");
      err.statusCode = 404;
      throw err;
    }
    return {
      message: `Company and ${result.deletedInternshipsCount} associated internship(s) deleted successfully.`,
      deletedInternshipsCount: result.deletedInternshipsCount,
    };
  }


  // 3. STUDENT DIRECTORY & REMOVAL
  async listStudents({ search } = {}) {
    const students = await StudentRepository.getAllStudents();

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      return students.filter(
        (s) =>
          (s.first_name && s.first_name.toLowerCase().includes(q)) ||
          (s.last_name && s.last_name.toLowerCase().includes(q)) ||
          (s.email && s.email.toLowerCase().includes(q)) ||
          (s.institute && s.institute.toLowerCase().includes(q))
      );
    }

    return students;
  }

  async getStudentDetails(studentId) {
    const student = await StudentRepository.getStudentDetails(studentId);
    if (!student) {
      const err = new Error("Student not found.");
      err.statusCode = 404;
      throw err;
    }
    return student;
  }

  async deleteStudent(studentId) {
    const result = await StudentRepository.deleteStudent(studentId);
    if (!result.deletedStudent) {
      const err = new Error("Student not found.");
      err.statusCode = 404;
      throw err;
    }
    return {
      message: `Student account and ${result.deletedApplicationsCount} application(s) deleted successfully.`,
      deletedApplicationsCount: result.deletedApplicationsCount,
    };
  }

  // 4. GLOBAL PLATFORM SETTINGS
  async getPlatformSettings() {
    return AnalyticsRepository.getSettings();
  }

async updatePlatformSettings(data, adminId) {
    const cleanData = {};

    if (data.platform_name) {
      cleanData.platform_name = data.platform_name.trim();
    }

    if (typeof data.auto_approve_companies === "boolean") {
      cleanData.auto_approve_companies = data.auto_approve_companies;
    }

    if (typeof data.maintenance_mode === "boolean") {
      cleanData.maintenance_mode = data.maintenance_mode;
    }

    if (data.min_match_score_threshold !== undefined) {
      const score = Number(data.min_match_score_threshold);
      if (score < 0 || score > 100 || Number.isNaN(score)) {
        const err = new Error("Match score must be between 0 and 100.");
        err.statusCode = 400;
        throw err;
      }
      cleanData.min_match_score_threshold = score;
    }

    if (data.max_applications_per_student !== undefined) {
      const limit = Number(data.max_applications_per_student);
      if (limit < 1 || limit > 50 || Number.isNaN(limit)) {
        const err = new Error("Max applications must be between 1 and 50.");
        err.statusCode = 400;
        throw err;
      }
      cleanData.max_applications_per_student = limit;
    }

    return AnalyticsRepository.updateSettings(cleanData, adminId);}}

module.exports = new ManagementService();