import { observer } from "mobx-react-lite";
import React, { useCallback, useEffect, useState } from "react";
import { arbitragesStore } from "../../common/store/ArbitragesStore";
import ArbitrageToolbar, { ArbTab } from "./ArbitrageToolbar";
import ArbitrageCard from "./ArbitrageCard";
import { arbBooks, arbKey } from "./arbitrageFormat";
import "./ValueBets.css";
import "./Arbitrage.css";

/** Интервал автообновления (кнопка ▶). */
const AUTO_REFRESH_MS = 30_000;
/** false — при открытии видна иконка ▶, как на макете. */
const AUTO_REFRESH_DEFAULT = false;
/** Банк по умолчанию. */
const DEFAULT_BANK = 100;

const uniqueSorted = (values: Array<string | null | undefined>) =>
    Array.from(new Set(values.filter((v): v is string => Boolean(v)))).sort((a, b) => a.localeCompare(b));

const ArbitragesViewPanel = observer(() => {
    const store = arbitragesStore;

    const [tab, setTab] = useState<ArbTab>("prematch");
    const [bank, setBank] = useState(DEFAULT_BANK);
    const [search, setSearch] = useState("");
    const [league, setLeague] = useState("");
    const [market, setMarket] = useState("");
    const [pinnedBook, setPinnedBook] = useState("");
    const [autoRefresh, setAutoRefresh] = useState(AUTO_REFRESH_DEFAULT);

    // Грузим обе вкладки сразу, чтобы счётчики были актуальны
    const refresh = useCallback(() => {
        void store.getPreamatchArbitrages();
        void store.getLiveArbitrages();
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
    const all = isLive ? store.liveArbitrages : store.prematcArbitrages;
    const loading = isLive ? !store.liveLoaded : !store.prematchLoaded;
    const error = isLive ? store.liveError : store.prematchError;
    const refreshing = store.prematchLoading || store.liveLoading;

    const leagues = uniqueSorted(all.map((a) => a.league));
    const markets = uniqueSorted(all.map((a) => a.market_kind));
    const books = uniqueSorted([...store.prematcArbitrages, ...store.liveArbitrages].flatMap(arbBooks));

    const q = search.trim().toLowerCase();
    const list = all
        .filter((a) => !q || [a.event_name, a.home_team, a.away_team].some((s) => (s ?? "").toLowerCase().includes(q)))
        .filter((a) => !league || a.league === league)
        .filter((a) => !market || a.market_kind === market)
        .filter((a) => !pinnedBook || arbBooks(a).includes(pinnedBook))
        .sort((a, b) => b.profit_percent - a.profit_percent);

    return (
        <div className="vb-page arb-page">
            <ArbitrageToolbar
                tab={tab}
                onTabChange={setTab}
                prematchCount={store.prematcArbitrages.length}
                liveCount={store.liveArbitrages.length}
                books={books}
                pinnedBook={pinnedBook}
                onPinBook={setPinnedBook}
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
                <div className="vb-empty">No arbitrages match your filters</div>
            ) : (
                <div className="vb-list">
                    {list.map((arb) => (
                        <ArbitrageCard key={arbKey(arb)} arb={arb} bank={bank} />
                    ))}
                </div>
            )}
        </div>
    );
});

export default ArbitragesViewPanel;
