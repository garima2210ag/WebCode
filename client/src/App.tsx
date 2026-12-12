import { useEffect, useState } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router-dom";
import { api } from "./api";
import type { User } from "./api";
import Auth from "./pages/Auth";
import Problems from "./pages/Problems";
import Problem from "./pages/Problem";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    api("auth/me")
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setChecked(true));
  }, []);

  async function logout() {
    await api("auth/logout", {});
    setUser(null);
  }

  if (!checked) return null;
  if (!user) return <Auth onLogin={setUser} />;

  return (
    <BrowserRouter>
      <header className="nav">
        <Link to="/" className="brand">WebCode</Link>
        <span>
          {user.username}{" "}
          <button className="link" onClick={logout}>Log out</button>
        </span>
      </header>
      <Routes>
        <Route path="/" element={<Problems />} />
        <Route path="/problems/:slug" element={<Problem />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}
