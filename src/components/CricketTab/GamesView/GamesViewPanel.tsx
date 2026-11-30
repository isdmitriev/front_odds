import React, { useCallback, useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { gamesStore } from "../../../common/store/GamesStore";
import GamesToolbar, { GamesTab } from "./GamesToolbar";
import GamesList from "./GamesList";
import "./ValueBets.css";
import "./Games.css";

/** Интервал автообновления (кнопка ▶). */
const AUTO_REFRESH_MS = 30_000;
/** false — при открытии видна иконка ▶. */
const AUTO_REFRESH_DEFAULT = false;

/** ISO-время → дата матча по местному времени: "2026-11-24" */
function localDateKey(iso: string): string {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${mm}-${dd}`;
}

const uniqueSorted = (values: Array<string | null | undefined>) =>
    Array.from(new Set(values.filter((v): v is string => Boolean(v)))).sort((a, b) => a.localeCompare(b));

const GamesViewPanel = observer(() => {
    const store = gamesStore;

    const [tab, setTab] = useState<GamesTab>("prematch");
    const [search, setSearch] = useState("");
    const [date, setDate] = useState("");
    const [tournament, setTournament] = useState("");
    const [autoRefresh, setAutoRefresh] = useState(AUTO_REFRESH_DEFAULT);

    // Обе вкладки сразу — чтобы счётчики были актуальны
    const refresh = useCallback(() => {
        void store.getPrematchGames();
        void store.getLiveGames();
    }, [store]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    useEffect(() => {
        if (!autoRefresh) return;
        const id = window.setInterval(refresh, AUTO_REFRESH_MS);
        return () => window.clearInterval(id);
    }, [autoRefresh, refresh]);

    // У вкладок разные турниры — при переключении сбрасываем фильтр турнира
    const changeTab = (next: GamesTab) => {
        setTab(next);
        setTournament("");
    };

    const isLive = tab === "live";
    const all = isLive ? store.live_games : store.prematch_games;
    const loading = isLive ? !store.liveLoaded : !store.prematchLoaded;
    const error = isLive ? store.liveError : store.prematchError;
    const refreshing = store.prematchLoading || store.liveLoading;

    const tournaments = uniqueSorted(all.map((g) => g.tournament_name));

    const q = search.trim().toLowerCase();
    const list = all
        .filter((g) => !q || [g.event_name, g.home_team, g.away_team].some((s) => (s ?? "").toLowerCase().includes(q)))
        .filter((g) => !tournament || g.tournament_name === tournament)
        .filter((g) => !date || localDateKey(g.start_time) === date);

    const filtered = Boolean(q || tournament || date);

    // Матчей по дням (с учётом поиска и турнира) — для календаря
    const dateCounts = new Map<string, number>();
    all
        .filter((g) => !q || [g.event_name, g.home_team, g.away_team].some((s) => (s ?? "").toLowerCase().includes(q)))
        .filter((g) => !tournament || g.tournament_name === tournament)
        .forEach((g) => {
            const key = localDateKey(g.start_time);
            if (key) dateCounts.set(key, (dateCounts.get(key) ?? 0) + 1);
        });

    return (
        <div className="vb-page gm-page">
            <GamesToolbar
                tab={tab}
                onTabChange={changeTab}
                prematchCount={store.prematch_games.length}
                liveCount={store.live_games.length}
                search={search}
                onSearchChange={setSearch}
                date={date}
                onDateChange={setDate}
                dateCounts={dateCounts}
                tournaments={tournaments}
                tournament={tournament}
                onTournamentChange={setTournament}
                autoRefresh={autoRefresh}
                onToggleAutoRefresh={() => setAutoRefresh((v) => !v)}
                refreshing={refreshing}
                onRefresh={refresh}
            />

            {error && (
                <div className="vb-alert" role="alert">
                    <span>{error}</span>
                    <button type="button" onClick={refresh}>
                        Retry
                    </button>
                </div>
            )}

            {loading ? (
                <div className="vb-list" aria-busy="true">
                    {Array.from({ length: 4 }, (_, i) => (
                        <div key={i} className="gm-skeleton vb-row--skeleton" />
                    ))}
                </div>
            ) : (
                <GamesList
                    games={list}
                    emptyText={filtered ? "No games match your filters" : isLive ? "No live games" : "No upcoming games"}
                />
            )}
        </div>
    );
});

export default GamesViewPanel;
