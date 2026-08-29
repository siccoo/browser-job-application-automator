import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  getApplicationState,
  getProfile,
  saveApplicationState,
  saveProfile,
} from "./storage";
import type { CandidateProfile, FormAnalysis } from "./types";
import "./styles.css";

function App() {
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [analysis, setAnalysis] = useState<FormAnalysis | null>(null);
  const [status, setStatus] = useState("Checking this page…");
  const [saving, setSaving] = useState(false);
  const [match, setMatch] = useState<number | null>(null);

  useEffect(() => {
    void (async () => {
      setProfile(await getProfile());
      const state = await getApplicationState();
      if (state.status === "filled") setStatus("Profile was filled recently.");
      try {
        const tabs = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });
        const tab = tabs[0];
        if (!tab?.id) throw new Error("No active tab");
        const response = await chrome.tabs.sendMessage(tab.id, {
          type: "analyze",
        });
        if (response?.ok) {
          setAnalysis(response.analysis);
          setStatus(
            `${response.analysis.fields.length} application field(s) detected`,
          );
        } else {
          setStatus("This page is not available for form automation.");
        }
      } catch {
        setStatus("Open a normal web page to analyze its application form.");
      }
    })();
  }, []);

  const update = (key: keyof CandidateProfile, value: string) => {
    setProfile((current) => (current ? { ...current, [key]: value } : current));
  };

  const analyzeJob = async () => {
    try {
      const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      if (!tabs[0]?.id) throw new Error("No active tab");
      const response = await chrome.tabs.sendMessage(tabs[0].id, {
        type: "analyze-job",
      });
      if (response?.ok) {
        setMatch(response.score);
        setStatus(`Job-fit signal: ${response.score}%`);
      }
    } catch {
      setStatus("Unable to analyze this page.");
    }
  };

  const fill = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      await saveProfile(profile);
      const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      if (!tabs[0]?.id) throw new Error("No active tab");
      const response = await chrome.tabs.sendMessage(tabs[0].id, {
        type: "fill-profile",
        profile,
      });
      if (response?.ok) {
        setStatus(`Filled ${response.filled} field(s)`);
        await saveApplicationState({
          status: "filled",
          lastFilledAt: Date.now(),
          pageUrl: tabs[0].url,
        });
      } else {
        setStatus("Could not fill this page.");
      }
    } catch {
      setStatus(
        "Unable to access this page. Try a standard job application page.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (!profile)
    return (
      <main className="app">
        <p>Loading…</p>
      </main>
    );

  return (
    <main className="app">
      <header>
        <div>
          <span className="eyebrow">BROWSER AUTOMATION DEMO</span>
          <h1>Job Application Automator</h1>
        </div>
        <span className="dot" aria-label="extension online" />
      </header>

      <section className="status" aria-live="polite">
        <strong>{status}</strong>
        {analysis && <span>{analysis.pageTitle || "Current page"}</span>}
      </section>

      <section className="profile">
        <h2>Candidate profile</h2>
        <label>
          Full name
          <input
            value={profile.fullName}
            onChange={(e) => update("fullName", e.target.value)}
          />
        </label>
        <label>
          Email
          <input
            type="email"
            value={profile.email}
            onChange={(e) => update("email", e.target.value)}
          />
        </label>
        <label>
          Phone
          <input
            value={profile.phone}
            onChange={(e) => update("phone", e.target.value)}
          />
        </label>
        <label>
          Location
          <input
            value={profile.location}
            onChange={(e) => update("location", e.target.value)}
          />
        </label>
        <label>
          LinkedIn
          <input
            value={profile.linkedIn}
            onChange={(e) => update("linkedIn", e.target.value)}
          />
        </label>
        <label>
          GitHub
          <input
            value={profile.github}
            onChange={(e) => update("github", e.target.value)}
          />
        </label>
        <label>
          Portfolio
          <input
            value={profile.portfolio}
            onChange={(e) => update("portfolio", e.target.value)}
          />
        </label>
      </section>

      {match !== null && (
        <section className="status">
          <strong>Job-fit signal: {match}%</strong>
          <span>
            Local, deterministic scoring — designed for secure AI/LLM
            integration later.
          </span>
        </section>
      )}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 8,
          marginTop: 10,
        }}
      >
        <button onClick={analyzeJob}>Analyze job</button>
        <button className="primary" onClick={fill} disabled={saving}>
          {saving ? "Filling…" : "Fill application form"}
        </button>
      </div>
      <p className="note">
        Demo only: review every field before submitting an application.
      </p>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
