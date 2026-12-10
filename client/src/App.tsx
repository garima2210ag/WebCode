import { useEffect, useState } from "react";

type User = { id: number; username: string; email: string };

async function api(path: string, body?: object) {
  const res = await fetch("/api/auth/" + path, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    api("me").then(setUser).catch(() => setUser(null));
  }, []);

  async function submit() {
    setError("");
    try {
      setUser(await api(mode, form));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function logout() {
    await api("logout", {});
    setUser(null);
  }

  if (user) {
    return (
      <div className="card">
        <h2>Welcome, {user.username}</h2>
        <p>{user.email}</p>
        <button onClick={logout}>Log out</button>
      </div>
    );
  }

  return (
    <div className="card">
      <h2>{mode === "login" ? "Log in" : "Sign up"}</h2>
      {mode === "register" && (
        <input
          placeholder="Username"
          onChange={(e) => setForm({ ...form, username: e.target.value })}
        />
      )}
      <input
        placeholder="Email"
        onChange={(e) => setForm({ ...form, email: e.target.value })}
      />
      <input
        placeholder="Password"
        type="password"
        onChange={(e) => setForm({ ...form, password: e.target.value })}
      />
      {error && <p className="error">{error}</p>}
      <button onClick={submit}>
        {mode === "login" ? "Log in" : "Create account"}
      </button>
      <button className="link" onClick={() => setMode(mode === "login" ? "register" : "login")}>
        {mode === "login" ? "Need an account? Sign up" : "Have an account? Log in"}
      </button>
    </div>
  );
}
