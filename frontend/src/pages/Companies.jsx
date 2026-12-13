import { useState, useEffect } from "react";
import {
  Search,
  X,
  CheckCircle2,
  Trash2,
  Briefcase,
  Users,
  MapPin,
  Mail,
} from "lucide-react";
import axiosClient from "../api/axiosClient";

export default function Companies() {
  const [companies, setCompanies] = useState([]);
  const [search, setSearch] = useState("");
  const [industryFilter, setIndustryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);

  const [selectedCompany, setSelectedCompany] = useState(null);
  const [activeInterns, setActiveInterns] = useState([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get("/admin/companies");
      setCompanies(res.data.companies || res.data || []);
    } catch (err) {
      console.error("Failed to fetch companies:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenReview = async (company) => {
    setSelectedCompany(company);
    setActiveInterns([]);
    setModalLoading(true);
    try {
      const res = await axiosClient.get(`/admin/companies/${company._id}`);
      const details = res.data.company || res.data;
      setSelectedCompany(details);
      setActiveInterns(
        res.data.activeInterns ||
          res.data.interns ||
          details.activeInterns ||
          []
      );
    } catch (err) {
      console.error("Failed to load company details:", err);
    } finally {
      setModalLoading(false);
    }
  };

  const handleApprove = async (companyId) => {
    setActionLoading(true);
    try {
      await axiosClient.patch(`/admin/companies/${companyId}/approve`);
      setSelectedCompany(null);
      fetchCompanies();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to approve company.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeapproveAndCascade = async (companyId) => {
    const confirmed = window.confirm(
      "De-approve this organisation? This will permanently delete the company account and cascade-delete all of its internships."
    );
    if (!confirmed) return;

    setActionLoading(true);
    try {
      await axiosClient.delete(`/admin/companies/${companyId}`);
      setSelectedCompany(null);
      fetchCompanies();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to de-approve company.");
    } finally {
      setActionLoading(false);
    }
  };

  const industries = [
    "ALL",
    ...new Set(companies.map((c) => c.industry).filter(Boolean)),
  ];

  const filteredCompanies = companies.filter((c) => {
    const isApproved = Boolean(c.isApproved || c.status === "Approved");
    const matchesSearch =
      (c.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (c.email || "").toLowerCase().includes(search.toLowerCase()) ||
      (c.location || "").toLowerCase().includes(search.toLowerCase());
    const matchesIndustry =
      industryFilter === "ALL" || c.industry === industryFilter;
    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "APPROVED" && isApproved) ||
      (statusFilter === "PENDING" && !isApproved);

    return matchesSearch && matchesIndustry && matchesStatus;
  });

  const pendingCount = companies.filter(
    (c) => !(c.isApproved || c.status === "Approved")
  ).length;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Trust & Safety</div>
          <h1 className="page-title">Organisation approvals & accounts</h1>
          <p className="page-subtitle">
            Verify organisation details before granting publishing access or manage approved partners.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="flex-row flex-wrap flex-1 gap-2">
            <div className="input-wrapper search-box">
              <Search size={16} className="text-muted" />
              <input
                type="text"
                placeholder="Search organisations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-control"
              />
            </div>

            <select
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
              className="select-control"
            >
              {industries.map((ind) => (
                <option key={ind} value={ind}>
                  {ind === "ALL" ? "All industries" : ind}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="select-control"
            >
              <option value="ALL">All statuses</option>
              <option value="APPROVED">Approved</option>
              <option value="PENDING">Approval Pending</option>
            </select>
          </div>

          <span className="text-xs text-muted">
            {pendingCount} awaiting review · {filteredCompanies.length} shown
          </span>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Organisation</th>
                <th>Industry</th>
                <th>Location</th>
                <th>Submitted</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center text-muted">
                    Loading organisations...
                  </td>
                </tr>
              ) : filteredCompanies.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center text-muted">
                    No organisations match your filters.
                  </td>
                </tr>
              ) : (
                filteredCompanies.map((company) => {
                  const isApproved = Boolean(
                    company.isApproved || company.status === "Approved"
                  );
                  return (
                    <tr key={company._id}>
                      <td>
                        <div className="entity-cell">
                          <div className="entity-avatar">
                            {(company.name || "C")[0].toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold">{company.name}</div>
                            <div className="text-xs text-muted">
                              {company.email || "No email provided"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{company.industry || "Technology"}</td>
                      <td>{company.location || "Remote"}</td>
                      <td className="text-secondary">
                        {company.createdAt
                          ? new Date(company.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "—"}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            isApproved ? "badge-success" : "badge-warning"
                          }`}
                        >
                          {isApproved ? "Approved" : "Approval Pending"}
                        </span>
                      </td>
                      <td className="text-right">
                        <button
                          type="button"
                          className="btn btn-outline"
                          onClick={() => handleOpenReview(company)}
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

      {/* Review Organisation Modal */}
      {selectedCompany && (
        <div className="modal-backdrop">
          <div className="card card-padded modal-card">
            <div className="flex-between mb-3">
              <div className="flex-row gap-2">
                <div className="entity-avatar">
                  {(selectedCompany.name || "C")[0].toUpperCase()}
                </div>
                <div>
                  <h3 className="text-lg font-bold">{selectedCompany.name}</h3>
                  <span
                    className={`badge ${
                      selectedCompany.isApproved || selectedCompany.status === "Approved"
                        ? "badge-success"
                        : "badge-warning"
                    }`}
                  >
                    {selectedCompany.isApproved || selectedCompany.status === "Approved"
                      ? "Approved"
                      : "Approval Pending"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCompany(null)}
                className="icon-btn"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid-2 subtle-box mb-3 text-sm">
              <div className="flex-row gap-2">
                <Mail size={15} className="text-muted" />
                <span>{selectedCompany.email || "—"}</span>
              </div>
              <div className="flex-row gap-2">
                <Briefcase size={15} className="text-muted" />
                <span>{selectedCompany.industry || "Technology"}</span>
              </div>
              <div className="flex-row gap-2">
                <MapPin size={15} className="text-muted" />
                <span>{selectedCompany.location || "Remote"}</span>
              </div>
              <div className="flex-row gap-2">
                <Users size={15} className="text-muted" />
                <span>{activeInterns.length} Active Interns</span>
              </div>
            </div>

            {selectedCompany.description && (
              <div className="mb-3">
                <div className="uppercase-label">Organisation Profile</div>
                <p className="text-sm text-secondary">
                  {selectedCompany.description}
                </p>
              </div>
            )}

            <div className="mb-3">
              <div className="uppercase-label">
                Students Currently Interning Here
              </div>

              {modalLoading ? (
                <p className="text-sm text-muted">Loading active interns...</p>
              ) : activeInterns.length === 0 ? (
                <p className="text-sm text-muted subtle-box">
                  No students currently placed at this organisation.
                </p>
              ) : (
                <div className="flex-col gap-2">
                  {activeInterns.map((item, idx) => (
                    <div key={item._id || idx} className="bordered-item">
                      <div>
                        <div className="font-semibold">
                          {item.student?.name || item.studentName || "Student"}
                        </div>
                        <div className="text-xs text-muted">
                          {item.internship?.title || item.role || "Intern"}
                        </div>
                      </div>
                      <span className="badge badge-success">Active</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-danger-outline"
                disabled={actionLoading}
                onClick={() => handleDeapproveAndCascade(selectedCompany._id)}
              >
                <Trash2 size={16} />
                <span>De-approve & Delete</span>
              </button>

              {!(
                selectedCompany.isApproved ||
                selectedCompany.status === "Approved"
              ) && (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={actionLoading}
                  onClick={() => handleApprove(selectedCompany._id)}
                >
                  <CheckCircle2 size={16} />
                  <span>{actionLoading ? "Approving..." : "Approve Organisation"}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}