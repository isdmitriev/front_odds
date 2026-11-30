import type ValueBetsResponse from "./valueOdds";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import ValueBets from "./ValueBets";
import ValueBetsToolbar from "./ValueBetsToolbar";
import { marketName } from "./valueBetsFormat";
import "./ValueBets.css";

const API_BASE_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:8000";

/** Интервал автообновления (кнопка ▶). */
const AUTO_REFRESH_MS = 30_000;
/** false — при открытии страницы видна иконка ▶, как на макете. */
const AUTO_REFRESH_DEFAULT = false;

const uniqueSorted = (values: string[]) =>
    Array.from(new Set(values.filter(Boolean))).sort((a, b) => a.localeCompare(b));

export default function ValueBetsView() {
    const navigate = useNavigate();
    const token = localStorage.getItem("access_token");
    const hasToken = Boolean(token) && token !== "null" && token !== "undefined";

    const [valueBets, setValueBets] = useState<ValueBetsResponse>();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [search, setSearch] = useState("");
    const [league, setLeague] = useState("");
    const [market, setMarket] = useState("");
    const [autoRefresh, setAutoRefresh] = useState(AUTO_REFRESH_DEFAULT);

    const abortRef = useRef<AbortController | null>(null);

    const load = useCallback(async () => {
        // if (!hasToken) return;
        abortRef.current?.abort();
        const ctrl = new AbortController();
        abortRef.current = ctrl;
        setRefreshing(true);

        try {
            const response = await fetch(`${API_BASE_URL}/odds/get-value-bets`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                    "ngrok-skip-browser-warning": "true",
                },
                signal: ctrl.signal,
            });
            if (response.status === 401) {
                navigate("/login", { replace: true });
                return;
            }
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data: ValueBetsResponse = await response.json();
            setValueBets(data);
            setError(null);
        } catch (e) {
            if ((e as Error).name === "AbortError") return;
            setError("Failed to load value bets.");
        } finally {
            if (abortRef.current === ctrl) {
                setRefreshing(false);
                setLoading(false);
            }
        }
    }, [hasToken, token, navigate]);

    // Нет токена — на логин (в эффекте, а не во время рендера)
    useEffect(() => {
        // if (!hasToken) navigate("/login", { replace: true });
    }, [hasToken, navigate]);

    // Первая загрузка; при размонтировании отменяем запрос
    useEffect(() => {
        load();
        return () => abortRef.current?.abort();
    }, [load]);

    // Автообновление
    useEffect(() => {
        if (!autoRefresh) return;
        const id = window.setInterval(load, AUTO_REFRESH_MS);
        return () => window.clearInterval(id);
    }, [autoRefresh, load]);

    const odds = useMemo(() => valueBets?.odds_list ?? [], [valueBets]);
    const leagues = useMemo(() => uniqueSorted(odds.map((b) => b.league_name)), [odds]);
    const markets = useMemo(() => uniqueSorted(odds.map(marketName)), [odds]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return odds
            .filter((b) => !q || b.event_name.toLowerCase().includes(q))
            .filter((b) => !league || b.league_name === league)
            .filter((b) => !market || marketName(b) === market)
            .sort((a, b) => b.ev - a.ev);
    }, [odds, search, league, market]);

    if (!hasToken) return null;

    return (
        <div className="vb-page">
            <ValueBetsToolbar
                total={odds.length}
                search={search}
                onSearchChange={setSearch}
                autoRefresh={autoRefresh}
                onToggleAutoRefresh={() => setAutoRefresh((v) => !v)}
                refreshing={refreshing}
                onRefresh={load}
                leagues={leagues}
                markets={markets}
                league={league}
                market={market}
                onLeagueChange={setLeague}
                onMarketChange={setMarket}
                onResetFilters={() => {
                    setLeague("");
                    setMarket("");
                }}
            />

            {error && (
                <div className="vb-alert" role="alert">
                    <span>{error}</span>
                    <button type="button" onClick={load}>
                        Retry
                    </button>
                </div>
            )}

            <ValueBets odds={filtered} loading={loading} />
        </div>
    );
}
