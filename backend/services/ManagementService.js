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
  async listCompanies({ status, search } = {}) {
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
          (c.contact_email && c.contact_email.toLowerCase().includes(q)) ||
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

  async updatePlatformSettings(data) {
    const cleanData = {};

    if (data.min_match_score_threshold !== undefined) {
      const score = Number(data.min_match_score_threshold);
      if (score < 0 || score > 100 || Number.isNaN(score)) {
        const err = new Error("Match score must be between 0 and 100.");
        err.statusCode = 400;
        throw err;
      }
      cleanData.min_match_score_threshold = score;
    }

    if (data.university_min_cgpa !== undefined) {
      const cgpa = Number(data.university_min_cgpa);
      if (cgpa < 0 || cgpa > 4 || Number.isNaN(cgpa)) {
        const err = new Error("Minimum CGPA must be between 0 and 4.0.");
        err.statusCode = 400;
        throw err;
      }
      cleanData.university_min_cgpa = cgpa;
    }

    if (typeof data.require_company_approval === "boolean") {
      cleanData.require_company_approval = data.require_company_approval;
    }

    if (typeof data.enable_email_notifications === "boolean") {
      cleanData.enable_email_notifications = data.enable_email_notifications;
    }

    if (typeof data.maintenance_mode === "boolean") {
      cleanData.maintenance_mode = data.maintenance_mode;
    }

    return AnalyticsRepository.updateSettings(cleanData);
  }
}

module.exports = new ManagementService();