import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";

type ProblemFull = {
  title: string;
  difficulty: string;
  description: string;
};

export default function Problem() {
  const { slug } = useParams();
  const [problem, setProblem] = useState<ProblemFull | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("problems/" + slug)
      .then(setProblem)
      .catch((e) => setError(e.message));
  }, [slug]);

  if (error) return <div className="page"><p className="error">{error}</p></div>;
  if (!problem) return <div className="page">Loading...</div>;

  return (
    <div className="page">
      <Link to="/">? All problems</Link>
      <h2>{problem.title}</h2>
      <span className="tag">{problem.difficulty}</span>
      <p className="desc">{problem.description}</p>
    </div>
  );
}
