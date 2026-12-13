import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Building2,
  Briefcase,
  ChevronRight,
  ArrowRight,
  Download,
  X,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { serverHealth } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    students: 0,
    organizations: 0,
    activeInternships: 0,
    pendingCompanies: 0,
  });
  const [pendingCompanies, setPendingCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchOverviewData();
  }, []);

  const fetchOverviewData = async () => {
    setLoading(true);
    try {
      const [overviewRes, companiesRes] = await Promise.all([
        axiosClient.get("/overview"),
        axiosClient.get("/companies"),
      ]);

      const kpis = overviewRes.data?.kpis || overviewRes.data || {};
      setStats({
        students: kpis.totalStudents ?? 0,
        organizations: kpis.totalCompanies ?? 0,
        activeInternships: kpis.totalInternships ?? 0,
        pendingCompanies: kpis.pendingCompanies ?? 0,
      });

      const allCompanies = companiesRes.data?.companies || companiesRes.data || [];
      const pending = allCompanies.filter((c) => !c.verified);
      setPendingCompanies(pending.slice(0, 4));
    } catch (err) {
      console.error("Failed to load overview:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (companyId) => {
    setActionLoading(true);
    try {
      await axiosClient.patch(`/companies/${companyId}/approve`);
      setSelectedCompany(null);
      fetchOverviewData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to approve organisation.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (companyId) => {
    if (!window.confirm("Reject and remove this organisation?")) return;
    setActionLoading(true);
    try {
      await axiosClient.delete(`/companies/${companyId}`);
      setSelectedCompany(null);
      fetchOverviewData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to remove organisation.");
    } finally {
      setActionLoading(false);
    }
  };

  const isOperational = serverHealth?.status === "Operational";

  const services = [
    { name: "Management service", status: serverHealth?.status || "Checking..." },
    { name: "Auth service", status: isOperational ? "Operational" : serverHealth?.status },
    { name: "Internship service", status: isOperational ? "Operational" : serverHealth?.status },
    { name: "Application service", status: isOperational ? "Operational" : serverHealth?.status },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Administration</div>
          <h1 className="page-title">Platform overview</h1>
          <p className="page-subtitle">
            Monitor platform activity, trust and operational health.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline"
          onClick={() => window.print()}
        >
          <Download size={16} />
          <span>Export report</span>
        </button>
      </div>

      {/* 3 KPI Cards */}
      <div className="grid-3">
        <div className="stat-card" onClick={() => navigate("/students")}>
          <div className="flex-row gap-3">
            <div className="stat-icon-box stat-icon-primary">
              <Users size={22} />
            </div>
            <div>
              <div className="text-xs text-secondary">Students</div>
              <div className="stat-value">
                {loading ? "—" : stats.students.toLocaleString()}
              </div>
              <div className="text-xs text-muted">Registered student accounts</div>
            </div>
          </div>
          <ChevronRight size={18} className="text-muted" />
        </div>

        <div className="stat-card" onClick={() => navigate("/companies")}>
          <div className="flex-row gap-3">
            <div className="stat-icon-box stat-icon-purple">
              <Building2 size={22} />
            </div>
            <div>
              <div className="text-xs text-secondary">Organisations</div>
              <div className="stat-value">
                {loading ? "—" : stats.organizations.toLocaleString()}
              </div>
              <div className="text-xs text-muted">
                {stats.pendingCompanies} awaiting review
              </div>
            </div>
          </div>
          <ChevronRight size={18} className="text-muted" />
        </div>

        <div className="stat-card" onClick={() => navigate("/analytics")}>
          <div className="flex-row gap-3">
            <div className="stat-icon-box stat-icon-success">
              <Briefcase size={22} />
            </div>
            <div>
              <div className="text-xs text-secondary">Active internships</div>
              <div className="stat-value">
                {loading ? "—" : stats.activeInternships.toLocaleString()}
              </div>
              <div className="text-xs text-muted">Verified & live listings</div>
            </div>
          </div>
          <ChevronRight size={18} className="text-muted" />
        </div>
      </div>

      {/* Bottom Split */}
      <div className="grid-split-wide">
        <div className="card card-padded">
          <div className="flex-between-start mb-3">
            <div>
              <h2 className="text-lg font-bold">Organisation approvals</h2>
              <p className="text-xs text-secondary">
                Profiles awaiting verification.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/companies")}
              className="btn-link"
            >
              <span>View all</span>
              <ArrowRight size={15} />
            </button>
          </div>

          {loading ? (
            <p className="text-sm text-muted py-4">
              Loading pending approvals...
            </p>
          ) : pendingCompanies.length === 0 ? (
            <p className="text-sm text-muted py-4">
              All organisations are verified. No pending approvals.
            </p>
          ) : (
            <div className="flex-col">
              {pendingCompanies.map((company) => {
                const companyName = company.company_name || company.name || "Company";
                return (
                  <div key={company._id} className="list-row">
                    <div className="entity-cell">
                      <div className="entity-avatar">
                        {companyName[0].toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-md">{companyName}</div>
                        <div className="text-xs text-muted">
                          {company.industry || "Technology"} ·{" "}
                          {company.location || "Remote"}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => setSelectedCompany(company)}
                    >
                      Review
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* System Status Card */}
        <div className="card card-padded">
          <div className="flex-between-start mb-3">
            <div>
              <h2 className="text-lg font-bold">System status</h2>
              <p className="text-xs text-secondary">
                {serverHealth?.lastChecked
                  ? `Last verified at ${serverHealth.lastChecked.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}`
                  : "Live service health."}
              </p>
            </div>

            <span
              className={`badge ${
                isOperational ? "badge-success" : "badge-warning"
              }`}
            >
              {isOperational ? "All operational" : serverHealth?.status}
            </span>
          </div>

          <div className="flex-col">
            {services.map((svc) => (
              <div key={svc.name} className="list-row text-sm">
                <div className="flex-row gap-2">
                  <span
                    className={`status-dot ${
                      isOperational ? "status-dot-online" : "status-dot-offline"
                    }`}
                  />
                  <span className="font-medium">{svc.name}</span>
                </div>
                <span
                  className={`text-xs font-semibold ${
                    isOperational ? "text-success" : "text-danger"
                  }`}
                >
                  {svc.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Review Organisation Modal */}
      {selectedCompany && (() => {
        const companyEmail = selectedCompany.contact_email || selectedCompany.email;
        const hasEmail = Boolean(companyEmail && companyEmail.trim());

        return (
          <div className="modal-backdrop">
            <div className="card card-padded modal-card">
              <div className="flex-between mb-3">
                <h3 className="text-lg font-bold">Review Organisation</h3>
                <button
                  type="button"
                  onClick={() => setSelectedCompany(null)}
                  className="icon-btn"
                >
                  <X size={20} />
                </button>
              </div>

              {!hasEmail && (
                <div className="alert-error mb-3">
                  <span>Cannot approve: Company contact email is missing.</span>
                </div>
              )}

              <div className="form-stack mb-4">
                <div>
                  <div className="text-xs text-muted">Company Name</div>
                  <div className="font-semibold">
                    {selectedCompany.company_name || selectedCompany.name}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-muted">Email</div>
                  <div>{companyEmail || "—"}</div>
                </div>
                <div className="grid-2">
                  <div>
                    <div className="text-xs text-muted">Industry</div>
                    <div>{selectedCompany.industry || "Technology"}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted">Location</div>
                    <div>{selectedCompany.location || "Remote"}</div>
                  </div>
                </div>
                {selectedCompany.website && (
                  <div>
                    <div className="text-xs text-muted">Website</div>
                    <div className="text-sm text-secondary">
                      {selectedCompany.website}
                    </div>
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-danger-outline"
                  disabled={actionLoading}
                  onClick={() => handleReject(selectedCompany._id)}
                >
                  <XCircle size={16} />
                  <span>Reject</span>
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={actionLoading || !hasEmail}
                  onClick={() => handleApprove(selectedCompany._id)}
                >
                  <CheckCircle2 size={16} />
                  <span>
                    {actionLoading ? "Saving..." : "Approve Organisation"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}