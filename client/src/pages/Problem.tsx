import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Editor from "@monaco-editor/react";
import { api } from "../api";

type ProblemFull = {
  title: string;
  difficulty: string;
  description: string;
  starter_html: string;
  starter_css: string;
  starter_js: string;
};

type TestResult = { name: string; passed: boolean; message?: string };
type Verdict = { status: string; results: TestResult[]; runtimeMs: number };
type Past = { id: number; status: string; runtime_ms: number; created_at: string };

type Tab = "html" | "css" | "js";
const LANG = { html: "html", css: "css", js: "javascript" } as const;

function label(status: string) {
  if (status === "ACCEPTED") return "Accepted";
  if (status === "WRONG_ANSWER") return "Wrong answer";
  if (status === "PENDING" || status === "RUNNING") return "Judging...";
  return "Judge error";
}

export default function Problem() {
  const { slug } = useParams();
  const alive = useRef(true);
  const [problem, setProblem] = useState<ProblemFull | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("html");
  const [code, setCode] = useState({ html: "", css: "", js: "" });
  const [preview, setPreview] = useState("");
  const [running, setRunning] = useState(false);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [submitError, setSubmitError] = useState("");
  const [history, setHistory] = useState<Past[]>([]);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const loadHistory = useCallback(() => {
    api("submissions/mine/" + slug)
      .then((h) => alive.current && setHistory(h))
      .catch(() => {});
  }, [slug]);

  useEffect(() => {
    setVerdict(null);
    setSubmitError("");
    api("problems/" + slug)
      .then((p: ProblemFull) => {
        setProblem(p);
        setCode({ html: p.starter_html, css: p.starter_css, js: p.starter_js });
      })
      .catch((e) => setError(e.message));
    loadHistory();
  }, [slug, loadHistory]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPreview(
        "<!doctype html><html><head><style>" +
          code.css +
          "</style></head><body>" +
          code.html +
          "<script>" +
          code.js +
          "</script></body></html>"
      );
    }, 300);
    return () => clearTimeout(t);
  }, [code]);

  async function submit() {
    setRunning(true);
    setVerdict(null);
    setSubmitError("");
    try {
      const { id } = await api("submissions", { slug, ...code });
      loadHistory();
      for (let i = 0; i < 60; i++) {
        await new Promise((r) => setTimeout(r, 1000));
        if (!alive.current) return;
        const v = await api("submissions/" + id);
        if (v.status !== "PENDING" && v.status !== "RUNNING") {
          setVerdict(v);
          loadHistory();
          return;
        }
      }
      setSubmitError("Judging is taking too long. Check your recent attempts in a moment.");
    } catch (e) {
      if (alive.current) setSubmitError((e as Error).message);
    } finally {
      if (alive.current) setRunning(false);
    }
  }

  if (error) return <div className="page"><p className="error">{error}</p></div>;
  if (!problem) return <div className="page">Loading...</div>;

  return (
    <div className="workspace">
      <section className="left">
        <Link to="/">&larr; All problems</Link>
        <h2>{problem.title}</h2>
        <span className="tag">{problem.difficulty}</span>
        <p className="desc">{problem.description}</p>

        {running && <p className="judging">Judging your code...</p>}
        {submitError && <p className="error">{submitError}</p>}

        {verdict && (
          <div className="verdict">
            <h3 className={verdict.status === "ACCEPTED" ? "ok" : "bad"}>
              {label(verdict.status)}
              <small> {verdict.runtimeMs} ms</small>
            </h3>
            {verdict.status === "ERROR" && (
              <p className="error">Something went wrong on our side. Please try again.</p>
            )}
            {verdict.results.map((r, i) => (
              <div key={i} className={r.passed ? "test pass" : "test fail"}>
                <div>
                  {r.passed ? "\u2713" : "\u2717"} {r.name}
                </div>
                {!r.passed && r.message && <div className="msg">{r.message}</div>}
              </div>
            ))}
          </div>
        )}

        {history.length > 0 && (
          <div className="history">
            <h4>Your recent attempts</h4>
            {history.map((h) => (
              <div key={h.id} className="hrow">
                <span className={h.status === "ACCEPTED" ? "ok" : "bad"}>
                  {label(h.status)}
                </span>
                <span>{new Date(h.created_at).toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="right">
        <div className="tabs">
          {(["html", "css", "js"] as Tab[]).map((t) => (
            <button
              key={t}
              className={t === tab ? "tab active" : "tab"}
              onClick={() => setTab(t)}
            >
              {t.toUpperCase()}
            </button>
          ))}
          <button className="submit" onClick={submit} disabled={running}>
            {running ? "Judging..." : "Submit"}
          </button>
        </div>

        <div className="editor-box">
          <Editor
            path={tab}
            language={LANG[tab]}
            value={code[tab]}
            onChange={(v) => setCode({ ...code, [tab]: v ?? "" })}
            options={{ minimap: { enabled: false }, fontSize: 14, scrollBeyondLastLine: false }}
          />
        </div>

        <iframe className="preview" title="preview" sandbox="allow-scripts" srcDoc={preview} />
      </section>
    </div>
  );
}
