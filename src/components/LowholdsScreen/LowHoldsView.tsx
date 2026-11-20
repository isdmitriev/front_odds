import React, { useCallback, useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { lowHoldStore } from "../../common/store/LowHoldStore";
import LowHoldToolbar, { LowHoldTab } from "./LowHoldToolbar";
import LowHoldCard from "./LowHoldCard";
import { betProviders } from "./lowHoldFormat";
import "./ValueBets.css";
import "./Arbitrage.css";
import "./LowHold.css";

/** Интервал автообновления (кнопка ▶). */
const AUTO_REFRESH_MS = 30_000;
/** false — при открытии видна иконка ▶. */
const AUTO_REFRESH_DEFAULT = false;

const uniqueSorted = (values: Array<string | null | undefined>) =>
    Array.from(new Set(values.filter((v): v is string => Boolean(v)))).sort((a, b) => a.localeCompare(b));

const LowHoldsView = observer(() => {
    const store = lowHoldStore;

    const [tab, setTab] = useState<LowHoldTab>("prematch");
    const [creditBook, setCreditBook] = useState("");
    const [search, setSearch] = useState("");
    const [league, setLeague] = useState("");
    const [market, setMarket] = useState("");
    const [autoRefresh, setAutoRefresh] = useState(AUTO_REFRESH_DEFAULT);

    // Обе вкладки сразу — чтобы счётчики были актуальны
    const refresh = useCallback(() => {
        void store.fetchPrematchLowHolds();
        void store.fetchLowHoldsLive();
    }, [store]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    useEffect(() => {
        if (!autoRefresh) return;
        const id = window.setInterval(refresh, AUTO_REFRESH_MS);
        return () => window.clearInterval(id);
    }, [autoRefresh, refresh]);

    const isLive = tab === "live";
    const all = isLive ? store.liveLowHolds : store.prematchLowHolds;
    const loading = isLive ? !store.liveLoaded : !store.prematchLoaded;
    const error = isLive ? store.liveError : store.prematchError;
    const refreshing = store.prematchLoading || store.liveLoading;

    const leagues = uniqueSorted(all.map((b) => b.tournament_name));
    const markets = uniqueSorted(all.map((b) => b.market_kind));
    const books = uniqueSorted([...store.prematchLowHolds, ...store.liveLowHolds].flatMap(betProviders));

    const q = search.trim().toLowerCase();
    const list = all
        .filter(
            (b) =>
                !q || [b.event_name, b.home_team_name, b.away_team_name].some((s) => (s ?? "").toLowerCase().includes(q))
        )
        .filter((b) => !league || b.tournament_name === league)
        .filter((b) => !market || b.market_kind === market)
        // Credit book — только по bet_provider плеч
        .filter((b) => !creditBook || betProviders(b).includes(creditBook))
        // Ниже hold — выше в списке
        .sort((a, b) => a.hold_percent - b.hold_percent);

    return (
        <div className="vb-page arb-page lh-page">
            <LowHoldToolbar
                tab={tab}
                onTabChange={setTab}
                prematchCount={store.prematchLowHolds.length}
                liveCount={store.liveLowHolds.length}
                books={books}
                creditBook={creditBook}
                onCreditBookChange={setCreditBook}
                search={search}
                onSearchChange={setSearch}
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
                <div className="vb-empty">No low hold markets match your filters</div>
            ) : (
                <div className="vb-list">
                    {list.map((bet) => (
                        <LowHoldCard key={bet.id} bet={bet} />
                    ))}
                </div>
            )}
        </div>
    );
});

export default LowHoldsView;
