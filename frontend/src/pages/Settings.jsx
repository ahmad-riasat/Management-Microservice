import { useState, useEffect } from "react";
import { Save, UserPlus, CheckCircle2 } from "lucide-react";
import axiosClient from "../api/axiosClient";

export default function Settings() {
  const [settings, setSettings] = useState({
    minCgpa: 2.5,
    matchScoreThreshold: 60,
    requireCompanyApproval: true,
    emailNotifications: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState("");

  const [inviteForm, setInviteForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "Administrator",
  });
  const [inviting, setInviting] = useState(false);
  const [inviteMsg, setInviteMsg] = useState("");
  const [inviteError, setInviteError] = useState("");

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get("/admin/settings");
      const s = res.data.settings || res.data;
      if (s) {
        setSettings({
          minCgpa: s.minCgpa ?? 2.5,
          matchScoreThreshold: s.matchScoreThreshold ?? 60,
          requireCompanyApproval: s.requireCompanyApproval ?? true,
          emailNotifications: s.emailNotifications ?? true,
        });
      }
    } catch (err) {
      console.error("Failed to fetch settings:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSettingsSavedMsg("");
    try {
      await axiosClient.put("/admin/settings", {
        minCgpa: Number(settings.minCgpa),
        matchScoreThreshold: Number(settings.matchScoreThreshold),
        requireCompanyApproval: Boolean(settings.requireCompanyApproval),
        emailNotifications: Boolean(settings.emailNotifications),
      });
      setSettingsSavedMsg("Platform settings updated successfully.");
      setTimeout(() => setSettingsSavedMsg(""), 3500);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save platform settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleInviteAdmin = async (e) => {
    e.preventDefault();
    setInviting(true);
    setInviteMsg("");
    setInviteError("");

    try {
      await axiosClient.post("/admin/invite", inviteForm);
      setInviteMsg(`Administrator account created for ${inviteForm.email}.`);
      setInviteForm({
        name: "",
        email: "",
        password: "",
        role: "Administrator",
      });
    } catch (err) {
      setInviteError(
        err.response?.data?.message || "Failed to create administrator account."
      );
    } finally {
      setInviting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">System Configuration</div>
          <h1 className="page-title">Platform settings</h1>
          <p className="page-subtitle">
            Configure eligibility thresholds, verification rules, and administrative access.
          </p>
        </div>
      </div>

      <div className="grid-split-settings">
        <div className="card card-padded">
          <h2 className="text-lg font-bold mb-1">
            Eligibility & governance rules
          </h2>
          <p className="text-xs text-secondary mb-4">
            These thresholds control automated internship matching and publishing workflows.
          </p>

          {loading ? (
            <p className="text-muted">Loading settings...</p>
          ) : (
            <form onSubmit={handleSaveSettings} className="form-stack">
              <div className="grid-2">
                <div className="form-field">
                  <label className="form-label">Minimum CGPA Floor (0.0 – 4.0)</label>
                  <div className="input-wrapper">
                    <input
                      type="number"
                      step="0.05"
                      min="0"
                      max="4"
                      required
                      value={settings.minCgpa}
                      onChange={(e) =>
                        setSettings({ ...settings, minCgpa: e.target.value })
                      }
                      className="input-control"
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label className="form-label">Match Score Threshold (%)</label>
                  <div className="input-wrapper">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      required
                      value={settings.matchScoreThreshold}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          matchScoreThreshold: e.target.value,
                        })
                      }
                      className="input-control"
                    />
                  </div>
                </div>
              </div>

              <label className="toggle-card">
                <div>
                  <div className="font-semibold text-md">
                    Require organisation approval
                  </div>
                  <div className="text-xs text-secondary">
                    New companies must be verified by an admin before posting internships.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.requireCompanyApproval}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      requireCompanyApproval: e.target.checked,
                    })
                  }
                  className="toggle-checkbox"
                />
              </label>

              <label className="toggle-card">
                <div>
                  <div className="font-semibold text-md">
                    Automated email notifications
                  </div>
                  <div className="text-xs text-secondary">
                    Send alerts for new company registrations and application status updates.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.emailNotifications}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      emailNotifications: e.target.checked,
                    })
                  }
                  className="toggle-checkbox"
                />
              </label>

              {settingsSavedMsg && (
                <div className="alert-success">
                  <CheckCircle2 size={16} />
                  <span>{settingsSavedMsg}</span>
                </div>
              )}

              <div className="flex-end">
                <button type="submit" disabled={saving} className="btn btn-primary">
                  <Save size={16} />
                  <span>{saving ? "Saving..." : "Save changes"}</span>
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="card card-padded">
          <h2 className="text-lg font-bold mb-1">Invite administrator</h2>
          <p className="text-xs text-secondary mb-4">
            Grant management portal access to a new platform administrator.
          </p>

          {inviteError && <div className="alert-error">{inviteError}</div>}

          {inviteMsg && (
            <div className="alert-success">
              <CheckCircle2 size={16} />
              <span>{inviteMsg}</span>
            </div>
          )}

          <form onSubmit={handleInviteAdmin} className="form-stack">
            <div className="form-field">
              <label className="form-label">Full Name</label>
              <div className="input-wrapper">
                <input
                  type="text"
                  required
                  placeholder="Ayesha Tariq"
                  value={inviteForm.name}
                  onChange={(e) =>
                    setInviteForm({ ...inviteForm, name: e.target.value })
                  }
                  className="input-control"
                />
              </div>
            </div>

            <div className="form-field">
              <label className="form-label">Work Email</label>
              <div className="input-wrapper">
                <input
                  type="email"
                  required
                  placeholder="ayesha@internhub.com"
                  value={inviteForm.email}
                  onChange={(e) =>
                    setInviteForm({ ...inviteForm, email: e.target.value })
                  }
                  className="input-control"
                />
              </div>
            </div>

            <div className="form-field">
              <label className="form-label">Temporary Password</label>
              <div className="input-wrapper">
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  value={inviteForm.password}
                  onChange={(e) =>
                    setInviteForm({ ...inviteForm, password: e.target.value })
                  }
                  className="input-control"
                />
              </div>
            </div>

            <div className="form-field">
              <label className="form-label">Role</label>
              <select
                value={inviteForm.role}
                onChange={(e) =>
                  setInviteForm({ ...inviteForm, role: e.target.value })
                }
                className="select-control"
              >
                <option value="Administrator">Administrator</option>
                <option value="Super Admin">Super Admin</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={inviting}
              className="btn btn-primary btn-full"
            >
              <UserPlus size={16} />
              <span>{inviting ? "Creating account..." : "Invite administrator"}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}