import { useState, useEffect } from "react";
import { Download } from "lucide-react";
import axiosClient from "../api/axiosClient";

const toBucket = (value, max) => {
  const pct = Math.round((value / Math.max(max, 1)) * 10) * 10;
  return Math.min(100, Math.max(10, pct));
};

const SWATCH_CLASSES = ["swatch-blue", "swatch-purple", "swatch-green"];
const STROKE_COLORS = ["#1d4ed8", "#7e22ce", "#15803d"];

export default function Analytics() {
  const [data, setData] = useState({
    funnel: [],
    modes: [],
    topSkills: [],
    industries: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get("/admin/analytics");
      const payload = res.data || {};
      setData({
        funnel: payload.funnel || [
          { stage: "Submitted", count: 1420 },
          { stage: "Shortlisted", count: 640 },
          { stage: "Interviewing", count: 310 },
          { stage: "Accepted / Hired", count: 185 },
        ],
        modes: payload.modes || [
          { label: "Remote", count: 148 },
          { label: "Hybrid", count: 102 },
          { label: "On-site", count: 76 },
        ],
        topSkills: payload.topSkills || [
          { skill: "React / Next.js", count: 142 },
          { skill: "Node.js / Express", count: 118 },
          { skill: "Python / Data", count: 96 },
          { skill: "UI/UX Figma", count: 74 },
          { skill: "MongoDB / SQL", count: 68 },
        ],
        industries: payload.industries || [
          { industry: "Tech", count: 78 },
          { industry: "Finance", count: 34 },
          { industry: "Health", count: 29 },
          { industry: "Design", count: 25 },
          { industry: "Energy", count: 18 },
        ],
      });
    } catch (err) {
      console.error("Failed to fetch analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  const maxFunnel = Math.max(...data.funnel.map((f) => f.count), 1);
  const maxSkill = Math.max(...data.topSkills.map((s) => s.count), 1);
  const maxIndustry = Math.max(...data.industries.map((i) => i.count), 1);
  const totalModes = data.modes.reduce((sum, m) => sum + m.count, 0) || 1;

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-eyebrow">Platform Intelligence</div>
          <h1 className="page-title">Analytics & insights</h1>
          <p className="page-subtitle">
            Track application conversion, work modes, skill demand, and industry distribution.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-outline"
          onClick={() => window.print()}
        >
          <Download size={16} />
          <span>Export charts</span>
        </button>
      </div>

      {loading ? (
        <p className="text-muted">Loading platform analytics...</p>
      ) : (
        <div className="grid-2">
          {/* 1. Application Funnel */}
          <div className="card card-padded">
            <h2 className="text-lg font-bold mb-1">Application funnel</h2>
            <p className="text-xs text-secondary mb-4">
              Student progression across hiring stages.
            </p>

            <div className="flex-col gap-3">
              {data.funnel.map((item) => {
                const pct = Math.round((item.count / maxFunnel) * 100);
                const bucket = toBucket(item.count, maxFunnel);
                return (
                  <div key={item.stage}>
                    <div className="flex-between text-sm mb-1">
                      <span className="font-semibold">{item.stage}</span>
                      <span className="text-secondary">
                        {item.count.toLocaleString()} ({pct}%)
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className={`progress-fill-primary w-${bucket}`} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Internship Modes (Pure SVG Donut Chart) */}
          <div className="card card-padded">
            <h2 className="text-lg font-bold mb-1">Internship modes</h2>
            <p className="text-xs text-secondary mb-4">
              Distribution of active listings by work arrangement.
            </p>

            <div className="flex-row gap-4 py-4">
              <svg width="140" height="140" viewBox="0 0 140 140">
                <g transform="rotate(-90 70 70)">
                  {data.modes.map((m, idx) => {
                    const fraction = m.count / totalModes;
                    const strokeDasharray = `${fraction * circumference} ${circumference}`;
                    const strokeDashoffset = -cumulativeOffset;
                    cumulativeOffset += fraction * circumference;

                    return (
                      <circle
                        key={m.label}
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="transparent"
                        stroke={STROKE_COLORS[idx % STROKE_COLORS.length]}
                        strokeWidth="18"
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={strokeDashoffset}
                      />
                    );
                  })}
                </g>
                <text
                  x="70"
                  y="68"
                  textAnchor="middle"
                  fontSize="18"
                  fontWeight="700"
                  fill="currentColor"
                >
                  {totalModes}
                </text>
                <text
                  x="70"
                  y="84"
                  textAnchor="middle"
                  fontSize="10"
                  fill="gray"
                >
                  LISTINGS
                </text>
              </svg>

              <div className="flex-col flex-1 gap-3">
                {data.modes.map((m, idx) => (
                  <div key={m.label} className="flex-between text-sm">
                    <div className="flex-row gap-2">
                      <span
                        className={`legend-swatch ${
                          SWATCH_CLASSES[idx % SWATCH_CLASSES.length]
                        }`}
                      />
                      <span className="font-medium">{m.label}</span>
                    </div>
                    <strong>
                      {m.count} ({Math.round((m.count / totalModes) * 100)}%)
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Top Demanded Skills */}
          <div className="card card-padded">
            <h2 className="text-lg font-bold mb-1">Top demanded skills</h2>
            <p className="text-xs text-secondary mb-4">
              Most requested technical & product skills across internships.
            </p>

            <div className="flex-col gap-3">
              {data.topSkills.map((item) => {
                const bucket = toBucket(item.count, maxSkill);
                return (
                  <div key={item.skill}>
                    <div className="flex-between text-sm mb-1">
                      <span className="font-semibold">{item.skill}</span>
                      <span className="text-muted">
                        {item.count} internships
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className={`progress-fill-purple w-${bucket}`} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. Organisations by Industry */}
          <div className="card card-padded">
            <h2 className="text-lg font-bold mb-1">
              Organisations by industry
            </h2>
            <p className="text-xs text-secondary mb-4">
              Verified employer breakdown by sector.
            </p>

            <div className="column-chart">
              {data.industries.map((item) => {
                const bucket = toBucket(item.count, maxIndustry);
                return (
                  <div key={item.industry} className="column-item">
                    <span className="text-xs font-bold mb-1">{item.count}</span>
                    <div className={`column-bar h-${bucket}`} />
                  </div>
                );
              })}
            </div>

            <div className="column-labels">
              {data.industries.map((item) => (
                <div key={item.industry} className="column-label">
                  {item.industry}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}