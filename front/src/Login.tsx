import React, { useState } from "react";
import { useNavigate } from "react-router";

/**
 * Simple Login page.
 * On successful "login" it redirects to /monitoring.
 *
 * Drop this file at: /src/Login.tsx
 */

const API_BASE = typeof window !== "undefined" && (window as any).REACT_APP_API_URL 
    ? (window as any).REACT_APP_API_URL 
    : "http://localhost:8080";

const authenticate = async (username: string, password: string): Promise<boolean> => {
    try {
        const response = await fetch(`${API_BASE}/api/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password }),
        });

        if (response.ok) {
            const data = await response.json();
            localStorage.setItem("jwt", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));
            return true;
        }
        return false;
    } catch (error) {
        console.error("Authentication error:", error);
        return false;
    }
};

export default function Login(): JSX.Element {
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            const ok = await authenticate(username, password);
            if (ok) {
                navigate("/monitoring", { replace: true });
            } else {
                setError("Invalid username or password");
            }
        } catch {
            setError("Login failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <style>
                {`
                    html, body, #root {
                        margin: 0;
                        padding: 0;
                        width: 100%;
                        height: 100%;
                    }
                `}
            </style>
            <div style={containerStyle}>
                <form onSubmit={onSubmit} style={formStyle} aria-label="login form">
                    <h2 style={{ margin: 0, marginBottom: 12, color: "#ff006e", textShadow: "2px 2px 0px #00ffff, 4px 4px 0px #ff006e", fontFamily: "'Press Start 2P', monospace", fontSize: 20 }}>Sign in</h2>

                    <label style={labelStyle}>
                        Username
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            style={inputStyle}
                            required
                            autoComplete="username"
                        />
                    </label>

                    <label style={labelStyle}>
                        Password
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={inputStyle}
                            required
                            autoComplete="current-password"
                        />
                    </label>

                    {error && <div style={errorStyle}>{error}</div>}

                    <button type="submit" disabled={loading} style={buttonStyle}>
                        {loading ? "Signing in..." : "Sign in"}
                    </button>
                </form>
            </div>
        </>
    );
}

/* Inline styles for a minimal look */
const containerStyle: React.CSSProperties = {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #1a1a2e 0%, #0f3460 100%)",
    padding: 16,
    width: "100%",
    height: "100%",
};

const formStyle: React.CSSProperties = {
    width: 360,
    padding: 24,
    borderRadius: 0,
    background: "#0f3460",
    border: "4px solid #00ff00",
    boxShadow: "0 0 20px rgba(0, 255, 0, 0.5), inset 0 0 10px rgba(0, 255, 255, 0.2)",
    display: "flex",
    flexDirection: "column",
    gap: 12,
};

const labelStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    fontSize: 14,
    color: "#00ff00",
    fontFamily: "'Press Start 2P', monospace",
    textShadow: "0 0 5px #00ff00",
};

const inputStyle: React.CSSProperties = {
    marginTop: 8,
    padding: "10px 12px",
    borderRadius: 0,
    border: "3px solid #00ff00",
    fontSize: 14,
    background: "#1a1a2e",
    color: "#00ff00",
    fontFamily: "'Press Start 2P', monospace",
    textShadow: "0 0 5px #00ff00",
};

const buttonStyle: React.CSSProperties = {
    marginTop: 6,
    padding: "10px 16px",
    borderRadius: 0,
    border: "3px solid #ff006e",
    background: "#ff006e",
    color: "#000",
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "'Press Start 2P', monospace",
    fontSize: 11,
    boxShadow: "0 4px 0px #cc0055, inset 0 -2px 0px rgba(0,0,0,0.2)",
    transform: "translateY(0)",
    transition: "all 0.05s",
};

const errorStyle: React.CSSProperties = {
    color: "#ff00ff",
    fontSize: 12,
    marginTop: 4,
    fontFamily: "'Press Start 2P', monospace",
    textShadow: "0 0 5px #ff00ff",
};