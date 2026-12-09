const { Company, Internship, Application, NotificationLog } = require("../models");

class CompanyRepository {
  async getAllCompanies() {
    return Company.find().select("-password_hash").sort({ created_at: -1 });
  }

  async getPendingCompanies() {
    return Company.find({ verified: false }).select("-password_hash").sort({ created_at: -1 });
  }

  async getCompanyDetails(companyId) {
    const company = await Company.findById(companyId).select("-password_hash").lean();
    if (!company) return null;

    // 1. Find all internships posted by this company
    const internships = await Internship.find({ company_id: companyId }).lean();
    const internshipIds = internships.map((item) => item._id);

    // 2. Find students currently doing internships at this company (status === "SELECTED")
    const activeApplications = await Application.find({
      job_id: { $in: internshipIds },
      status: "SELECTED",
    })
      .populate("student_id", "first_name last_name email")
      .populate("job_id", "title internship_mode duration")
      .lean();

    const currentInterns = activeApplications.map((app) => ({
      application_id: app._id,
      student_name: app.student_id
        ? `${app.student_id.first_name} ${app.student_id.last_name}`
        : "Unknown Student",
      student_email: app.student_id ? app.student_id.email : "",
      internship_title: app.job_id ? app.job_id.title : "Internship",
      internship_mode: app.job_id ? app.job_id.internship_mode : "",
      selected_at: app.created_at,
    }));

    return {
      ...company,
      internships,
      current_interns: currentInterns,
    };
  }

  async approveCompany(companyId) {
    return Company.findByIdAndUpdate(
      companyId,
      { $set: { verified: true } },
      { new: true }
    ).select("-password_hash");
  }

  async deleteCompany(companyId) {
    // 1. Find all internships belonging to this company
    const internships = await Internship.find({ company_id: companyId }).select("_id").lean();
    const internshipIds = internships.map((item) => item._id);

    // 2. Delete all applications & notification logs tied to those internships
    if (internshipIds.length > 0) {
      await Application.deleteMany({ job_id: { $in: internshipIds } });
      await NotificationLog.deleteMany({ job_id: { $in: internshipIds } });
    }

    // 3. Delete all internships posted by this company
    const deletedInternships = await Internship.deleteMany({ company_id: companyId });

    // 4. Delete the company account itself
    const deletedCompany = await Company.findByIdAndDelete(companyId);

    return {
      deletedCompany,
      deletedInternshipsCount: deletedInternships.deletedCount || 0,
    };
  }
}

module.exports = new CompanyRepository();