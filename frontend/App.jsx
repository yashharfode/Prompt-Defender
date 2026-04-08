import React, { useState } from "react";
import InputBox from "./components/InputBox.jsx";
import ResultCard from "./components/ResultCard.jsx";

const apiBase =
  window.location.port === "8000" ? "http://127.0.0.1:5000" : window.location.origin;
const apiUrl = `${apiBase}/analyze`;

const getRiskClass = (risk) =>
  risk === "Dangerous" ? "dangerous" : risk === "Risky" ? "risky" : "safe";

const App = () => {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const dangerousCount = history.filter((item) => item.risk === "Dangerous").length;
  const latestRisk = result?.risk || "Standby";
  const latestScore = result?.score ?? 0;

  const scan = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      setResult(data);
      setHistory((h) => [
        { id: Date.now(), input: prompt, ...data },
        ...h.slice(0, 19),
      ]);
    } catch (e) {
      setResult({ risk: "Risky", score: 50, message: "Could not contact backend" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid">
      <div>
        <div className="panel-grid">
          <div className="mini-stat">
            <div className="mini-stat-label">Current State</div>
            <div className="mini-stat-value">{latestRisk}</div>
            <div className="mini-stat-copy">Latest scan status shown with live threat color.</div>
          </div>
          <div className="mini-stat">
            <div className="mini-stat-label">Threat Score</div>
            <div className="mini-stat-value">{latestScore}/100</div>
            <div className="mini-stat-copy">Risk intensity updates instantly after every scan.</div>
          </div>
          <div className="mini-stat">
            <div className="mini-stat-label">Blocked Signals</div>
            <div className="mini-stat-value">{dangerousCount}</div>
            <div className="mini-stat-copy">Dangerous prompts flagged in this active session.</div>
          </div>
        </div>
        <InputBox value={prompt} onChange={setPrompt} onScan={scan} loading={loading} />
        <ResultCard result={result} />
      </div>
      <div className="sidebar-stack">
        <div className="card">
          <div className="section-title" style={{ marginBottom: 10 }}>Why It Stands Out</div>
          <div className="tip-list">
            <div className="tip">
              <span className="tip-icon">01</span>
              <span>Detects prompt injection patterns before model execution.</span>
            </div>
            <div className="tip">
              <span className="tip-icon">02</span>
              <span>Highlights threat level with a visual score meter.</span>
            </div>
            <div className="tip">
              <span className="tip-icon">03</span>
              <span>Maintains recent scans so you can compare suspicious inputs.</span>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-title">
            <div>
              <div className="section-title">Recent Scans</div>
              <div className="tiny">Latest prompt checks in this session</div>
            </div>
            <span className="badge safe">{history.length} Saved</span>
          </div>
          {history.length === 0 && (
            <div className="history-empty muted">
              No scans yet. Run your first prompt to populate the activity feed.
            </div>
          )}
          {history.map((item) => (
            <div key={item.id} className="history-item">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                <div className="muted" style={{ fontSize: 12 }}>
                  {new Date(item.id).toLocaleTimeString()}
                </div>
                <span className={`badge ${getRiskClass(item.risk)}`}>
                  {item.risk}
                </span>
              </div>
              <div style={{ marginTop: 8, whiteSpace: "pre-wrap", wordBreak: "break-word", lineHeight: 1.6 }}>
                {item.input}
              </div>
              <div className="muted" style={{ marginTop: 8 }}>
                Score {item.score} • {item.message}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default App;
