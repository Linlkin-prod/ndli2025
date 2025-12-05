import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate } from "react-router";

type UserProgress = {
    id: string;
    name: string;
    progress: number; // 0-100
};

type LeaderboardEntry = {
    id: number;
    username: string;
    score: number;
};

const STORAGE_KEY = "monitoring_leaderboard_v1";
const API_BASE = typeof window !== "undefined" && (window as any).REACT_APP_API_URL 
    ? (window as any).REACT_APP_API_URL 
    : "http://localhost:8080";

const defaultLeaderboard: LeaderboardEntry[] = [];

export default function Monitoring(): JSX.Element {
    const navigate = useNavigate();
    const [tab, setTab] = useState<"progress" | "leaderboard">("progress");
    const [users, setUsers] = useState<UserProgress[]>([]);
    const [query, setQuery] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        const token = localStorage.getItem("jwt");
        if (!token) {
            navigate("/login");
        }
    }, [navigate]);

    // Memoize fetchUsers to prevent infinite loop
    const fetchUsers = useCallback(async () => {
        setLoading(true);
        const token = localStorage.getItem("jwt");
        if (!token) {
            console.error("No JWT token found");
            navigate("/login");
            return;
        }

        try {
            const response = await fetch(`${API_BASE}/api/users`, {
                method: "GET",
                headers: { 
                    "Authorization": `Bearer ${token}`
                },
                credentials: "include",
            });
            if (response.ok) {
                const data = await response.json();
                const transformed: UserProgress[] = Array.isArray(data)
                    ? data.map((user: Record<string, unknown>) => ({
                        id: String(user.id || ""),
                        name: String(user.username || "Unknown"),
                        progress: Number(user.progress),
                    }))
                    : [];
                setUsers(transformed);
            } else {
                console.error("Failed to fetch users");
            }
        } catch (error) {
            console.error("Fetch users error:", error);
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    // Fetch users from API on mount only
    useEffect(() => {
        fetchUsers();
    }, []);

    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return defaultLeaderboard;
            const parsed = JSON.parse(raw) as LeaderboardEntry[];
            return parsed;
        } catch {
            return defaultLeaderboard;
        }
    });

    // Fetch scoreboard from API on mount and when tab changes
    useEffect(() => {
        if (tab === "leaderboard") {
            fetchScoreboard();
        }
    }, [tab]);

    async function fetchScoreboard() {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE}/api/scoreboard`);
            if (response.ok) {
                const data = await response.json();
                const transformed: LeaderboardEntry[] = Array.isArray(data)
                    ? data.map((entry) => ({
                        id: entry[0],
                        username: entry[1],
                        score: Number(entry[2]),
                    }))
                    : [];
                setLeaderboard(transformed);
            }
        } catch (error) {
            console.error("Failed to fetch scoreboard:", error);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(leaderboard));
        } catch {
            // ignore
        }
    }, [leaderboard]);

    // Progress Tab helpers
    const filteredUsers = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return users;
        return users.filter(u => u.name.toLowerCase().includes(q) || u.id.toLowerCase().includes(q));
    }, [users, query]);

    // Leaderboard helpers
    const [editingId, setEditingId] = useState<string | null>(null);
    const [drafts, setDrafts] = useState<Record<string, { username: string; score: string }>>({});

    useEffect(() => {
        // initialize drafts from leaderboard when switching to leaderboard tab
        if (tab === "leaderboard") {
            const initial: Record<string, { username: string; score: string }> = {};
            leaderboard.forEach((l, idx) => (initial[`entry_${idx}`] = { username: l.username, score: String(l.score) }));
            setDrafts(initial);
            setEditingId(null);
        }
    }, [tab, leaderboard]);

    function updateDraft(id: string, field: "username" | "score", value: string) {
        setDrafts(prev => ({ ...prev, [id]: { ...(prev[id] || { username: "", score: "0" }), [field]: value } }));
    }

    function startEdit(id: string) {
        setEditingId(id);
    }

    function cancelEdit() {
        setEditingId(null);
    }

    async function applyEdit(id: string) {
        const d = drafts[id];
        if (!d) return;
        const score = Number(d.score);
        if (Number.isNaN(score)) return;

        const token = localStorage.getItem("jwt");
        if (!token) {
            console.error("No JWT token found");
            navigate("/login");
            return;
        }

        const entryIndex = parseInt(id.split("_")[1]);
        const scoreId = leaderboard[entryIndex]?.id;

        if (!scoreId) {
            console.error("Score ID not found");
            return;
        }

        try {
            const response = await fetch(`${API_BASE}/api/scoreboard/${scoreId}`, {
                method: "PUT",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                credentials: "include",
                body: JSON.stringify({ username: d.username.trim(), score }),
            });
            if (response.ok) {
                setEditingId(null);
                fetchScoreboard();
            } else {
                console.error("Failed to update score");
            }
        } catch (error) {
            console.error("Update score error:", error);
        }
    }

    async function addEntry() {
        const id = `l_${Date.now()}`;
        const newEntry = { username: "New player", score: "0" };
        setDrafts(prev => ({ ...prev, [id]: newEntry }));
        setEditingId(id);

        const token = localStorage.getItem("jwt");
        if (!token) {
            console.error("No JWT token found");
            navigate("/login");
            return;
        }

        // Auto-submit the new entry
        try {
            const response = await fetch(`${API_BASE}/api/submitScore`, {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                credentials: "include",
                body: JSON.stringify({ username: newEntry.username, score: parseInt(newEntry.score) }),
            });
            if (response.ok) {
                fetchScoreboard();
            } else {
                console.error("Failed to add entry");
            }
        } catch (error) {
            console.error("Add entry error:", error);
        }
    }

    async function removeEntry(id: string) {
        const token = localStorage.getItem("jwt");
        if (!token) {
            console.error("No JWT token found");
            navigate("/login");
            return;
        }

        const entryIndex = parseInt(id.split("_")[1]);
        const scoreId = leaderboard[entryIndex]?.id;

        if (!scoreId) {
            console.error("Score ID not found");
            return;
        }

        try {
            const response = await fetch(`${API_BASE}/api/scoreboard/${scoreId}`, {
                method: "DELETE",
                headers: { 
                    "Authorization": `Bearer ${token}`
                },
                credentials: "include",
            });
            if (response.ok) {
                setDrafts(prev => {
                    const copy = { ...prev };
                    delete copy[id];
                    return copy;
                });
                if (editingId === id) setEditingId(null);
                fetchScoreboard();
            } else {
                console.error("Failed to delete score");
            }
        } catch (error) {
            console.error("Delete score error:", error);
        }
    }

    // Retro Gaming Styles
    const retroContainerStyle: React.CSSProperties = {
        padding: 20,
        fontFamily: "'Press Start 2P', 'Courier New', monospace",
        maxWidth: 980,
        margin: "0 auto",
        background: "linear-gradient(135deg, #1a1a2e 0%, #0f3460 100%)",
        minHeight: "100vh",
        color: "#00ff00",
        textShadow: "2px 2px 0px #00ffff, 4px 4px 0px #ff00ff",
        width: "100%",
    };

    const retroTabStyle = (active: boolean): React.CSSProperties => ({
        padding: "12px 20px",
        cursor: "pointer",
        background: active ? "#ff006e" : "#1a1a2e",
        color: active ? "#000" : "#00ff00",
        border: "3px solid " + (active ? "#00ff00" : "#00ffff"),
        fontSize: 12,
        fontWeight: "bold",
        textShadow: active ? "none" : "2px 2px 0px #00ffff",
        boxShadow: active ? "inset 0 0 10px rgba(255, 0, 110, 0.5)" : "0 0 10px rgba(0, 255, 0, 0.3)",
        transform: active ? "scale(1.05)" : "scale(1)",
        transition: "all 0.1s",
        height: 48,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        whiteSpace: "nowrap",
    });

    const retroCardStyle: React.CSSProperties = {
        background: "#0f3460",
        border: "4px solid #00ff00",
        borderRadius: 0,
        padding: 16,
        marginTop: 16,
        boxShadow: "0 0 20px rgba(0, 255, 0, 0.5), inset 0 0 10px rgba(0, 255, 255, 0.2)",
        position: "relative",
    };

    const retroButtonStyle: React.CSSProperties = {
        padding: "10px 16px",
        borderRadius: 0,
        border: "3px solid #00ff00",
        background: "#ff006e",
        color: "#000",
        fontFamily: "'Press Start 2P', monospace",
        fontSize: 11,
        fontWeight: "bold",
        cursor: "pointer",
        boxShadow: "0 4px 0px #cc0055, inset 0 -2px 0px rgba(0,0,0,0.2)",
        transform: "translateY(0)",
        transition: "all 0.05s",
    };

    const retroButtonHoverStyle: React.CSSProperties = {
        ...retroButtonStyle,
        transform: "translateY(2px)",
        boxShadow: "0 2px 0px #cc0055",
    };

    const retroInputStyle: React.CSSProperties = {
        padding: 12,
        borderRadius: 0,
        border: "3px solid #00ff00",
        background: "#1a1a2e",
        color: "#00ff00",
        fontFamily: "'Press Start 2P', monospace",
        fontSize: 11,
        textShadow: "0 0 5px #00ff00",
    };

    const progressBarStyle: React.CSSProperties = {
        height: 16,
        background: "#1a1a2e",
        borderRadius: 0,
        overflow: "hidden",
        border: "2px solid #00ffff",
        boxShadow: "inset 0 0 10px rgba(0, 255, 255, 0.3)",
    };

    return (
        <div style={retroContainerStyle}>
            <style>
                {`
                    @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap');
                    * { margin: 0; padding: 0; box-sizing: border-box; }
                    html, body, #root { 
                        margin: 0; 
                        padding: 0; 
                        width: 100%; 
                        height: 100%;
                    }
                    button:hover { transform: translateY(-2px) !important; }
                    input:focus { outline: none; box-shadow: 0 0 20px rgba(0, 255, 0, 0.8) !important; }
                `}
            </style>

            <div style={{ textAlign: "center", marginBottom: 24, fontSize: 28, color: "#ff006e", textShadow: "3px 3px 0px #00ffff, 6px 6px 0px #00ff00" }}>
                ► ADMIN MONITOR ◄
            </div>

            <div style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "center", marginBottom: 24, flexWrap: "wrap" }}>
                <div style={retroTabStyle(tab === "progress")} onClick={() => setTab("progress")}>
                    ◆ USER PROGRESS ◆
                </div>
                <div style={retroTabStyle(tab === "leaderboard")} onClick={() => setTab("leaderboard")}>
                    ★ LEADERBOARD ★
                </div>
            </div>

            {tab === "progress" && (
                <div style={retroCardStyle}>
                    <div style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center" }}>
                        <input
                            placeholder="SEARCH..."
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            style={{ ...retroInputStyle, flex: 1 }}
                        />
                        <div style={{ color: "#00ffff", fontSize: 11, fontWeight: "bold" }}>
                            P1s: {filteredUsers.length}
                        </div>
                    </div>

                    <div style={{ display: "grid", gap: 12 }}>
                        {filteredUsers.map(u => (
                            <div key={u.id} style={{ display: "flex", gap: 16, alignItems: "center", background: "#1a1a2e", border: "2px solid #00ffff", padding: 12 }}>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                                        <div style={{ fontWeight: "bold", color: "#00ff00" }}>{u.name.toUpperCase()}</div>
                                    </div>
                                    <div style={progressBarStyle}>
                                        <div style={{ width: `${u.progress}%`, height: "100%", background: "linear-gradient(90deg, #ff006e, #ffbe0b)", boxShadow: "0 0 10px rgba(255, 0, 110, 0.8)" }} />
                                    </div>
                                </div>
                                <div style={{ width: 70, textAlign: "right", color: "#ffbe0b", fontWeight: "bold", fontSize: 14 }}>{u.progress}%</div>
                            </div>
                        ))}
                        {filteredUsers.length === 0 && <div style={{ color: "#ff006e", fontSize: 12, textAlign: "center" }}>░░░ NO PLAYERS ░░░</div>}
                    </div>
                </div>
            )}

            {tab === "leaderboard" && (
                <div style={retroCardStyle}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
                        <div style={{ display: "flex", gap: 12 }}>
                            <button
                                onMouseEnter={e => Object.assign(e.currentTarget.style, retroButtonHoverStyle)}
                                onMouseLeave={e => Object.assign(e.currentTarget.style, retroButtonStyle)}
                                onClick={addEntry}
                                style={retroButtonStyle}
                            >
                                + ADD
                            </button>
                            <button
                                onMouseEnter={e => Object.assign(e.currentTarget.style, retroButtonHoverStyle)}
                                onMouseLeave={e => Object.assign(e.currentTarget.style, retroButtonStyle)}
                                onClick={fetchScoreboard}
                                disabled={loading}
                                style={{ ...retroButtonStyle, opacity: loading ? 0.6 : 1 }}
                            >
                                {loading ? "..." : "🔄"}
                            </button>
                            <div style={{ color: "#00ffff", padding: 12, fontSize: 11, fontWeight: "bold" }}>{leaderboard.length} ENTRIES</div>
                        </div>
                        <div style={{ color: "#ff006e", fontSize: 10 }}>⚡ API SYNC ⚡</div>
                    </div>

                    <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
                            <thead>
                                <tr style={{ background: "#ff006e", color: "#000" }}>
                                    <th style={{ padding: "10px 8px", textAlign: "left", fontWeight: "bold" }}>RANK</th>
                                    <th style={{ padding: "10px 8px", textAlign: "left", fontWeight: "bold" }}>NAME</th>
                                    <th style={{ padding: "10px 8px", textAlign: "left", fontWeight: "bold" }}>SCORE</th>
                                    <th style={{ padding: "10px 8px", textAlign: "left", fontWeight: "bold" }}>ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody>
                                {leaderboard.map((entry, idx) => {
                                    const id = `entry_${idx}`;
                                    const d = drafts[id] || { username: entry.username, score: String(entry.score) };
                                    const isEditing = editingId === id;
                                    return (
                                        <tr key={id} style={{ background: idx % 2 === 0 ? "#0f3460" : "#1a1a2e", borderBottom: "2px solid #00ffff", color: "#00ff00" }}>
                                            <td style={{ padding: "10px 8px", width: 50, fontWeight: "bold", color: "#ffbe0b" }}>#{idx + 1}</td>
                                            <td style={{ padding: "10px 8px", minWidth: 150 }}>
                                                {isEditing ? (
                                                    <input
                                                        value={d.username}
                                                        onChange={e => updateDraft(id, "username", e.target.value)}
                                                        style={{ ...retroInputStyle, width: "100%", minWidth: 100 }}
                                                    />
                                                ) : (
                                                    <div style={{ fontWeight: "bold", color: "#ff006e" }}>{(entry.username || "").toUpperCase()} {JSON.stringify(entry)}</div>
                                                )}
                                            </td>
                                            <td style={{ padding: "10px 8px", width: 120 }}>
                                                {isEditing ? (
                                                    <input
                                                        value={d.score}
                                                        onChange={e => updateDraft(id, "score", e.target.value)}
                                                        style={{ ...retroInputStyle, width: "100%", minWidth: 80 }}
                                                    />
                                                ) : (
                                                    <div style={{ fontWeight: "bold", color: "#ffbe0b", fontSize: 13 }}>{entry.score}</div>
                                                )}
                                            </td>
                                            <td style={{ padding: "10px 8px", minWidth: 240 }}>
                                                {isEditing ? (
                                                    <div style={{ display: "flex", gap: 8 }}>
                                                        <button
                                                            onMouseEnter={e => Object.assign(e.currentTarget.style, { ...retroButtonStyle, background: "#00ff00", color: "#000" })}
                                                            onMouseLeave={e => Object.assign(e.currentTarget.style, { ...retroButtonStyle, background: "#00ff00", color: "#000" })}
                                                            onClick={() => applyEdit(id)}
                                                            style={{ ...retroButtonStyle, background: "#00ff00", color: "#000" }}
                                                        >
                                                            OK
                                                        </button>
                                                        <button
                                                            onMouseEnter={e => Object.assign(e.currentTarget.style, retroButtonHoverStyle)}
                                                            onMouseLeave={e => Object.assign(e.currentTarget.style, retroButtonStyle)}
                                                            onClick={cancelEdit}
                                                            style={retroButtonStyle}
                                                        >
                                                            BACK
                                                        </button>
                                                        <button
                                                            onMouseEnter={e => Object.assign(e.currentTarget.style, retroButtonHoverStyle)}
                                                            onMouseLeave={e => Object.assign(e.currentTarget.style, retroButtonStyle)}
                                                            onClick={() => removeEntry(id)}
                                                            style={{ ...retroButtonStyle, background: "#ff1744" }}
                                                        >
                                                            DEL
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div style={{ display: "flex", gap: 8 }}>
                                                        <button
                                                            onMouseEnter={e => Object.assign(e.currentTarget.style, retroButtonHoverStyle)}
                                                            onMouseLeave={e => Object.assign(e.currentTarget.style, retroButtonStyle)}
                                                            onClick={() => startEdit(id)}
                                                            style={retroButtonStyle}
                                                        >
                                                            EDIT
                                                        </button>
                                                        <button
                                                            onMouseEnter={e => Object.assign(e.currentTarget.style, retroButtonHoverStyle)}
                                                            onMouseLeave={e => Object.assign(e.currentTarget.style, retroButtonStyle)}
                                                            onClick={() => removeEntry(id)}
                                                            style={{ ...retroButtonStyle, background: "#ff1744" }}
                                                        >
                                                            DEL
                                                        </button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                                {leaderboard.length === 0 && (
                                    <tr>
                                        <td colSpan={4} style={{ padding: 16, color: "#ff006e", textAlign: "center" }}>░░░ NO SCORES YET ░░░</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}