import { useState, useEffect } from "react";
import {
  Search,
  X,
  Trash2,
  FileText,
  Briefcase,
  CheckCircle2,
  GraduationCap,
} from "lucide-react";
import axiosClient from "../api/axiosClient";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentDetails, setStudentDetails] = useState({
    resume: null,
    currentInternships: [],
    completedInternships: [],
  });
  const [modalLoading, setModalLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get("/admin/students");
      setStudents(res.data.students || res.data || []);
    } catch (err) {
      console.error("Failed to fetch students:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenReview = async (student) => {
    setSelectedStudent(student);
    setStudentDetails({
      resume: null,
      currentInternships: [],
      completedInternships: [],
    });
    setModalLoading(true);

    try {
      const res = await axiosClient.get(`/admin/students/${student._id}`);
      const data = res.data;
      setSelectedStudent(data.student || student);
      setStudentDetails({
        resume: data.resume || data.student?.resume || null,
        currentInternships:
          data.currentInternships || data.ongoingInternships || [],
        completedInternships: data.completedInternships || [],
      });
    } catch (err) {
      console.error("Failed to load student details:", err);
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteStudent = async (studentId) => {
    const confirmed = window.confirm(
      "Permanently delete this student account, resume, and all associated applications?"
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      await axiosClient.delete(`/admin/students/${studentId}`);
      setSelectedStudent(null);
      fetchStudents();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete student account.");
    } finally {
      setDeleting(false);
    }
  };

  const filteredStudents = students.filter(
    (s) =>
      (s.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (s.email || "").toLowerCase().includes(search.toLowerCase()) ||
      (s.university || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Access Control</div>
          <h1 className="page-title">Student accounts</h1>
          <p className="page-subtitle">
            Inspect student resumes, active internship placements, and account status.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="input-wrapper search-box">
            <Search size={16} className="text-muted" />
            <input
              type="text"
              placeholder="Search name, email or university..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-control"
            />
          </div>

          <span className="text-xs text-muted">
            {filteredStudents.length.toLocaleString()} student accounts
          </span>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>University / Major</th>
                <th>CGPA</th>
                <th>Joined</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="text-center text-muted">
                    Loading student accounts...
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center text-muted">
                    No student accounts found.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => {
                  const initials = (student.name || "ST")
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()
                    .slice(0, 2);

                  return (
                    <tr key={student._id}>
                      <td>
                        <div className="entity-cell">
                          <div className="entity-avatar">{initials}</div>
                          <div>
                            <div className="font-semibold">{student.name}</div>
                            <div className="text-xs text-muted">
                              {student.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div>{student.university || "University Student"}</div>
                        <div className="text-xs text-muted">
                          {student.major || student.degree || "Computer Science"}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-neutral">
                          {student.cgpa ? Number(student.cgpa).toFixed(2) : "N/A"}
                        </span>
                      </td>
                      <td className="text-secondary">
                        {student.createdAt
                          ? new Date(student.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "—"}
                      </td>
                      <td className="text-right">
                        <button
                          type="button"
                          className="btn btn-outline"
                          onClick={() => handleOpenReview(student)}
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review Student Modal */}
      {selectedStudent && (
        <div className="modal-backdrop">
          <div className="card card-padded modal-card">
            <div className="flex-between mb-3">
              <div>
                <h3 className="text-lg font-bold">{selectedStudent.name}</h3>
                <p className="text-xs text-muted">{selectedStudent.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="icon-btn"
              >
                <X size={20} />
              </button>
            </div>

            {modalLoading ? (
              <p className="text-sm text-muted py-4">
                Loading resume and internship history...
              </p>
            ) : (
              <div className="form-stack mb-4">
                <div className="subtle-box">
                  <div className="flex-row gap-1 uppercase-label text-primary-color">
                    <FileText size={15} />
                    <span>Resume Summary</span>
                  </div>

                  {studentDetails.resume ? (
                    <div className="text-sm">
                      <div className="flex-row gap-4 mb-2">
                        <span className="flex-row gap-1">
                          <GraduationCap size={14} />
                          <strong>Degree:</strong>{" "}
                          {studentDetails.resume.degree || selectedStudent.major || "—"}
                        </span>
                        <span>
                          <strong>CGPA:</strong>{" "}
                          {studentDetails.resume.cgpa ?? selectedStudent.cgpa ?? "—"}
                        </span>
                      </div>

                      {studentDetails.resume.summary && (
                        <p className="text-secondary mb-2">
                          {studentDetails.resume.summary}
                        </p>
                      )}

                      {Array.isArray(studentDetails.resume.skills) &&
                        studentDetails.resume.skills.length > 0 && (
                          <div className="flex-row flex-wrap gap-1">
                            {studentDetails.resume.skills.map((skill) => (
                              <span key={skill} className="badge badge-neutral">
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted">No resume uploaded yet.</p>
                  )}
                </div>

                <div>
                  <div className="flex-row gap-1 uppercase-label">
                    <Briefcase size={14} />
                    <span>
                      Currently Doing ({studentDetails.currentInternships.length})
                    </span>
                  </div>

                  {studentDetails.currentInternships.length === 0 ? (
                    <p className="text-xs text-muted">
                      Not currently active in any internship.
                    </p>
                  ) : (
                    <div className="flex-col gap-2">
                      {studentDetails.currentInternships.map((item, i) => (
                        <div key={item._id || i} className="bordered-item">
                          <div>
                            <strong>{item.title || item.internship?.title}</strong>
                            <div className="text-xs text-muted">
                              {item.company?.name || item.companyName || "Organisation"}
                            </div>
                          </div>
                          <span className="badge badge-success">In Progress</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex-row gap-1 uppercase-label">
                    <CheckCircle2 size={14} />
                    <span>
                      Completed Internships ({studentDetails.completedInternships.length})
                    </span>
                  </div>

                  {studentDetails.completedInternships.length === 0 ? (
                    <p className="text-xs text-muted">
                      No completed internships recorded.
                    </p>
                  ) : (
                    <div className="flex-col gap-2">
                      {studentDetails.completedInternships.map((item, i) => (
                        <div key={item._id || i} className="bordered-item">
                          <div>
                            <strong>{item.title || item.internship?.title}</strong>
                            <div className="text-xs text-muted">
                              {item.company?.name || item.companyName || "Organisation"}
                            </div>
                          </div>
                          <span className="badge badge-neutral">Completed</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-danger-outline"
                disabled={deleting}
                onClick={() => handleDeleteStudent(selectedStudent._id)}
              >
                <Trash2 size={16} />
                <span>{deleting ? "Deleting..." : "Delete Account"}</span>
              </button>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setSelectedStudent(null)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}