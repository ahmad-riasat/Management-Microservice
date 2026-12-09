const {
  Student,Company,Internship,Application,Resume,NotificationLog,SystemSettings,} = require("../models");

class AnalyticsRepository {
  async getOverviewMetrics() {
    const [
      totalStudents,totalCompanies,verifiedCompanies,pendingCompanies,totalInternships,totalApplications,
      placedStudents,recentApplications,] = await Promise.all([
      Student.countDocuments(),
      Company.countDocuments(),
      Company.countDocuments({ verified: true }),
      Company.countDocuments({ verified: false }),
      Internship.countDocuments(),
      Application.countDocuments(),
      Application.countDocuments({ status: "SELECTED" }),
      Application.find()
        .populate("student_id", "first_name last_name email")
        .populate({
          path: "job_id",
          select: "title company_id",
          populate: { path: "company_id", select: "company_name" },
        })
        .sort({ created_at: -1 })
        .limit(6)
        .lean(),
    ]);

    const placementRate =
      totalApplications > 0 ? Math.round((placedStudents / totalApplications) * 100) : 0;

    return {
      kpis: {
        totalStudents,
        totalCompanies,
        verifiedCompanies,
        pendingCompanies,
        totalInternships,
        totalApplications,
        placedStudents,
        placementRate,
      },
      recentActivity: recentApplications.map((app) => ({
        id: app._id,
        student_name: app.student_id
          ? `${app.student_id.first_name} ${app.student_id.last_name}`
          : "Student",
        internship_title: app.job_id ? app.job_id.title : "Internship",
        company_name:
          app.job_id && app.job_id.company_id ? app.job_id.company_id.company_name : "Company",
        status: app.status,
        match_score: app.match_score,
        created_at: app.created_at,
      })),
    };
  }

  async getChartsData() {
    const [
      statusBreakdown,
      modeBreakdown,
      topSkills,
      monthlyGrowth,
      matchScoreAgg,
      totalNotifications,
    ] = await Promise.all([
      // Chart 1: Application Funnel Breakdown (APPLIED, SHORTLISTED, SELECTED, REJECTED)
      Application.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),

      // Chart 2: Internship Mode Breakdown (Remote, Hybrid, On-site)
      Internship.aggregate([
        { $group: { _id: { $ifNull: ["$internship_mode", "Unspecified"] }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),

      // Chart 3: Top 8 In-Demand Student Skills from Resumes
      Resume.aggregate([
        { $unwind: "$skills" },
        { $group: { _id: { $toLower: "$skills" }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),

      // Chart 4: Monthly Application Trend
      Application.aggregate([
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m", date: "$created_at" } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        { $limit: 6 },
      ]),

      // Average AI Match Score across all applications
      Application.aggregate([
        { $group: { _id: null, avgScore: { $avg: "$match_score" } } },
      ]),

      NotificationLog.countDocuments(),
    ]);

    return {
      applicationFunnel: statusBreakdown.map((item) => ({
        label: item._id || "UNKNOWN",
        value: item.count,
      })),
      internshipModes: modeBreakdown.map((item) => ({
        label: item._id,
        value: item.count,
      })),
      topSkills: topSkills.map((item) => ({
        label: item._id,
        value: item.count,
      })),
      monthlyApplications: monthlyGrowth.map((item) => ({
        month: item._id,
        count: item.count,
      })),
      avgMatchScore:
        matchScoreAgg.length > 0 && matchScoreAgg[0].avgScore
          ? Math.round(matchScoreAgg[0].avgScore)
          : 0,
      totalNotificationsSent: totalNotifications,
    };
  }

  async getSettings() {
    let settings = await SystemSettings.findOne({ key: "global" }).lean();
    if (!settings) {
      settings = await SystemSettings.create({
        key: "global",
        platform_name: "InternHub Management",
        auto_approve_companies: false,
        min_match_score_threshold: 60,
        max_applications_per_student: 10,
        maintenance_mode: false,
      });
    }
    return settings;
  }

  async updateSettings(updates, adminId) {
    return SystemSettings.findOneAndUpdate(
      { key: "global" },
      {
        $set: {
          ...updates,
          updated_by: adminId,
          updated_at: new Date(),
        },
      },
      { new: true, upsert: true }
    );
  }
}

module.exports = new AnalyticsRepository();