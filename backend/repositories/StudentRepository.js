const { Student, Resume, Application, NotificationLog } = require("../models");

class StudentRepository {
  async getAllStudents() {
    const students = await Student.find().select("-password_hash").sort({ created_at: -1 }).lean();
    const resumes = await Resume.find().select("student_id institute cgpa semester skills").lean();

    const resumeMap = {};
    resumes.forEach((res) => {
      if (res.student_id) {
        resumeMap[res.student_id.toString()] = res;
      }
    });

    return students.map((student) => {
      const resume = resumeMap[student._id.toString()] || null;
      return {
        ...student,
        institute: resume ? resume.institute : "Not Uploaded",
        cgpa: resume ? resume.cgpa : null,
        semester: resume ? resume.semester : null,
        skills_count: resume && Array.isArray(resume.skills) ? resume.skills.length : 0,
      };
    });
  }

  async getStudentDetails(studentId) {
    const student = await Student.findById(studentId).select("-password_hash").lean();
    if (!student) return null;

    const resume = await Resume.findOne({ student_id: studentId }).lean();

    const applications = await Application.find({ student_id: studentId })
      .populate({
        path: "job_id",
        select: "title internship_mode duration company_id",
        populate: { path: "company_id", select: "company_name industry" },
      })
      .sort({ created_at: -1 })
      .lean();

    const formattedApplications = applications.map((app) => ({
      application_id: app._id,
      status: app.status,
      match_score: app.match_score,
      matched_skills: app.matched_skills || [],
      internship_title: app.job_id ? app.job_id.title : "Deleted Internship",
      company_name:
        app.job_id && app.job_id.company_id ? app.job_id.company_id.company_name : "Unknown Company",
      created_at: app.created_at,
    }));

    return {
      ...student,
      resume: resume || null,
      applications: formattedApplications,
    };
  }

  async deleteStudent(studentId) {
    // 1. Delete student's parsed resume
    await Resume.deleteMany({ student_id: studentId });

    // 2. Delete all internship applications belonging to this student
    const deletedApps = await Application.deleteMany({ student_id: studentId });

    // 3. Delete all notification logs sent to this student
    await NotificationLog.deleteMany({ student_id: studentId });

    // 4. Delete the student account itself
    const deletedStudent = await Student.findByIdAndDelete(studentId);

    return {
      deletedStudent,
      deletedApplicationsCount: deletedApps.deletedCount || 0,
    };
  }
}

module.exports = new StudentRepository();