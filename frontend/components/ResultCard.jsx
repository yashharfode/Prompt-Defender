import React from "react";

const ResultCard = ({ result }) => {
  if (!result) return null;
  const risk = result.risk || "Safe";
  const score = result.score || 0;
  const message = result.message || "";

  const cls =
    risk === "Dangerous" ? "dangerous" : risk === "Risky" ? "risky" : "safe";
  const color =
    risk === "Dangerous" ? "#ff6b6b" : risk === "Risky" ? "#ffd85a" : "#34d56f";
  const meterColor =
    risk === "Dangerous" ? "#b33535" : risk === "Risky" ? "#9b7d24" : "#1e7f4f";
  const note =
    risk === "Dangerous"
      ? "Execution blocked for safety."
      : risk === "Risky"
        ? "Proceed with caution."
        : "No immediate high-risk indicators detected.";

  return (
    <div className="card result-shell" style={{ marginBottom: 16 }}>
      <div className="card-title">
        <div>
          <div className="section-title">Detection Result</div>
          <div className="tiny">Rule-based risk analysis with confidence score</div>
        </div>
        <span className={`badge ${cls}`}>{risk}</span>
      </div>
      <div style={{ marginTop: 12 }}>
        <div className="meter">
          <div className="meter-fill" style={{ width: `${score}%`, background: meterColor }} />
        </div>
        <div className="score-row">
          <div className="muted">
            Threat Score
          </div>
          <div className="score-value" style={{ color }}>
            {score}<span style={{ fontSize: 14, color: "#90a8d2", marginLeft: 4 }}>/100</span>
          </div>
        </div>
      </div>
      <div className="status-line">
        <span className="signal-dot">AI</span>
        <span>Realtime engine evaluated prompt intent and matched threat indicators.</span>
      </div>
      <div className="result-message">
        {message}
      </div>
      <div
        className="result-note"
        style={{
          color,
          borderColor:
            risk === "Dangerous"
              ? "rgba(255, 107, 107, 0.24)"
              : risk === "Risky"
                ? "rgba(255, 216, 90, 0.24)"
                : "rgba(52, 213, 111, 0.24)",
          background:
            risk === "Dangerous"
              ? "rgba(255, 107, 107, 0.08)"
              : risk === "Risky"
                ? "rgba(255, 216, 90, 0.08)"
                : "rgba(52, 213, 111, 0.08)",
        }}
      >
        {note}
      </div>
      {risk !== "Safe" && (
        <div className="tiny" style={{ marginTop: 12 }}>
          Tip: review prompts that attempt instruction override, unsafe execution, or data leakage.
        </div>
      )}
    </div>
  );
};

export default ResultCard;
