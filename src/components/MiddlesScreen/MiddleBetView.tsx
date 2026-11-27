import React, { useCallback, useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { middleStore } from "../../common/store/MiddleBetStore";
import MiddleToolbar, { MiddleTab } from "./MiddleToolbar";
import MiddleCard from "./MiddleCard";
import { DEFAULT_BANK } from "./middleFormat";
import "../common/ValueBets.css";
import "../common/Arbitrage.css";
import "./Middle.css";

/** Интервал автообновления (кнопка ▶). */
const AUTO_REFRESH_MS = 30_000;
/** false — при открытии видна иконка ▶. */
const AUTO_REFRESH_DEFAULT = false;

const uniqueSorted = (values: Array<string | null | undefined>) =>
    Array.from(new Set(values.filter((v): v is string => Boolean(v)))).sort((a, b) => a.localeCompare(b));

const MiddleBetView = observer(() => {
    const store = middleStore;

    const [tab, setTab] = useState<MiddleTab>("prematch");
    const [bank, setBank] = useState(DEFAULT_BANK);
    const [search, setSearch] = useState("");
    const [league, setLeague] = useState("");
    const [market, setMarket] = useState("");
    const [autoRefresh, setAutoRefresh] = useState(AUTO_REFRESH_DEFAULT);

    // Обе вкладки сразу — чтобы счётчики были актуальны
    const refresh = useCallback(() => {
        void store.fetchPrematchMiddles();
        void store.fetchLiveMiddles();
    }, [store]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    useEffect(() => {
        if (!autoRefresh) return;
        const id = window.setInterval(refresh, AUTO_REFRESH_MS);
        return () => window.clearInterval(id);
    }, [autoRefresh, refresh]);

    // У вкладок разные лиги/рынки — при переключении сбрасываем фильтры
    const changeTab = (next: MiddleTab) => {
        setTab(next);
        setLeague("");
        setMarket("");
    };

    const isLive = tab === "live";
    const all = isLive ? store.liveMiddles : store.prematchMiddles;
    const loading = isLive ? !store.liveLoaded : !store.prematchLoaded;
    const error = isLive ? store.liveError : store.prematchError;
    const refreshing = store.prematchLoading || store.liveLoading;

    const leagues = uniqueSorted(all.map((m) => m.tournament_name));
    const markets = uniqueSorted(all.map((m) => m.market_kind));

    const q = search.trim().toLowerCase();
    const list = all
        .filter(
            (m) => !q || [m.event_name, m.home_team, m.away_team, m.player].some((s) => (s ?? "").toLowerCase().includes(q))
        )
        .filter((m) => !league || m.tournament_name === league)
        .filter((m) => !market || m.market_kind === market)
        // Выше EV — выше в списке; без EV — в конце
        .sort((a, b) => (b.ev ?? -Infinity) - (a.ev ?? -Infinity));

    return (
        <div className="vb-page arb-page mid-page">
            <MiddleToolbar
                tab={tab}
                onTabChange={changeTab}
                prematchCount={store.prematchMiddles.length}
                liveCount={store.liveMiddles.length}
                search={search}
                onSearchChange={setSearch}
                bank={bank}
                onBankChange={setBank}
                autoRefresh={autoRefresh}
                onToggleAutoRefresh={() => setAutoRefresh((v) => !v)}
                refreshing={refreshing}
                onRefresh={refresh}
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
                    <button type="button" onClick={refresh}>
                        Retry
                    </button>
                </div>
            )}

            {loading ? (
                <div className="vb-list" aria-busy="true">
                    {Array.from({ length: 4 }, (_, i) => (
                        <div key={i} className="arb-card arb-card--skeleton vb-row--skeleton" />
                    ))}
                </div>
            ) : list.length === 0 ? (
                <div className="vb-empty">No middles match your filters</div>
            ) : (
                <div className="vb-list">
                    {list.map((bet) => (
                        <MiddleCard key={bet.id} bet={bet} bank={bank} />
                    ))}
                </div>
            )}
        </div>
    );
});

export default MiddleBetView;
