import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";

type Problem = {
  id: number;
  slug: string;
  title: string;
  difficulty: string;
  type: string;
};

export default function Problems() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api("problems")
      .then(setProblems)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="page">
      <h2>Problems</h2>
      {error && <p className="error">{error}</p>}
      {problems.map((p) => (
        <Link key={p.id} to={"/problems/" + p.slug} className="row">
          <span>
            {p.id}. {p.title}
          </span>
          <span className="tag">{p.difficulty}</span>
        </Link>
      ))}
    </div>
  );
}
