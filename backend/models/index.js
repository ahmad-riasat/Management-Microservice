const mongoose = require("mongoose");
const { Schema } = mongoose;

// 1. Management Administrators (`management`)
const managementSchema = new Schema(
  {
    first_name: { type: String, required: true, trim: true },
    last_name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true },
    created_at: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

// 2. Students (`student`)
const studentSchema = new Schema(
  {
    first_name: { type: String, required: true, trim: true },
    last_name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String },
    created_at: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

// 3. Student Resumes (`resume`)
const resumeSchema = new Schema(
  {
    student_id: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    institute: { type: String },
    education: { type: String },
    cgpa: { type: Number },
    semester: { type: Number },
    experience_months: { type: Number, default: 0 },
    phone_number: { type: String },
    skills: [{ type: String }],
    projects: [{ type: String }],
    updated_at: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

// 4. Companies / Organizations (`company`)
const companySchema = new Schema(
  {
    company_name: { type: String, required: true, trim: true },
    industry: { type: String, default: "Technology" },
    location: { type: String, default: "" },
    website: { type: String, default: "" },
    contact_email: { type: String, required: true, lowercase: true, trim: true },
    password_hash: { type: String },
    verified: { type: Boolean, default: false },
    created_at: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

// 5. Internships (`internship`)
const internshipSchema = new Schema(
  {
    company_id: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    title: { type: String, required: true },
    description: { type: String },
    duration: { type: String },
    internship_mode: { type: String },
    required_skills: [{ type: String }],
    min_cgpa: { type: Number },
    target_semester: { type: Number },
    min_experience_months: { type: Number },
    stipend: { type: Number },
    status: { type: String, enum: ["OPEN", "CLOSED"], default: "OPEN" },
    dsl_policy: { type: String },
    updated_at: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

// 6. Applications (`applications`)
const applicationSchema = new Schema(
  {
    student_id: { type: Schema.Types.ObjectId, ref: "Student", required: true },
    resume_id: { type: Schema.Types.ObjectId, ref: "Resume" },
    job_id: { type: Schema.Types.ObjectId, ref: "Internship", required: true },
    match_score: { type: Number },
    matched_skills: [{ type: String }],
    status: {
      type: String,
      enum: ["MATCHED", "APPLIED", "INTERVIEW", "SELECTED", "REJECTED"],
      default: "MATCHED",
    },
    interview_details: { type: Schema.Types.Mixed, default: null },
    tasks: [{ type: Schema.Types.Mixed }],
    created_at: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

// 7. Notification Logs (`notification_logs`)
const notificationLogSchema = new Schema(
  {
    student_id: { type: Schema.Types.ObjectId, ref: "Student" },
    job_id: { type: Schema.Types.ObjectId, ref: "Internship" },
    channel: { type: String, default: "EMAIL" },
    status: { type: String, default: "SENT" },
    sent_at: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

// 8. Platform Settings Singleton (`platform_settings`)
const platformSettingsSchema = new Schema(
  {
    _id: { type: String, default: "global_config" },
    min_match_score_threshold: { type: Number, default: 65, min: 0, max: 100 },
    university_min_cgpa: { type: Number, default: 2.5, min: 0, max: 4 },
    require_company_approval: { type: Boolean, default: true },
    enable_email_notifications: { type: Boolean, default: true },
    maintenance_mode: { type: Boolean, default: false },
    updated_at: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

module.exports = {
  Management: mongoose.model("Management", managementSchema, "management"),
  Student: mongoose.model("Student", studentSchema, "student"),
  Resume: mongoose.model("Resume", resumeSchema, "resume"),
  Company: mongoose.model("Company", companySchema, "company"),
  Internship: mongoose.model("Internship", internshipSchema, "internship"),
  Application: mongoose.model("Application", applicationSchema, "applications"),
  NotificationLog: mongoose.model("NotificationLog", notificationLogSchema, "notification_logs"),
  PlatformSettings: mongoose.model("PlatformSettings", platformSettingsSchema, "platform_settings"),
};