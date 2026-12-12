import { useEffect, useState } from "react";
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

type Tab = "html" | "css" | "js";
const LANG = { html: "html", css: "css", js: "javascript" } as const;

export default function Problem() {
  const { slug } = useParams();
  const [problem, setProblem] = useState<ProblemFull | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("html");
  const [code, setCode] = useState({ html: "", css: "", js: "" });
  const [preview, setPreview] = useState("");

  useEffect(() => {
    api("problems/" + slug)
      .then((p: ProblemFull) => {
        setProblem(p);
        setCode({ html: p.starter_html, css: p.starter_css, js: p.starter_js });
      })
      .catch((e) => setError(e.message));
  }, [slug]);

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

  if (error) return <div className="page"><p className="error">{error}</p></div>;
  if (!problem) return <div className="page">Loading...</div>;

  return (
    <div className="workspace">
      <section className="left">
        <Link to="/">&larr; All problems</Link>
        <h2>{problem.title}</h2>
        <span className="tag">{problem.difficulty}</span>
        <p className="desc">{problem.description}</p>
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

