import React, { useEffect, useRef, useState } from "react";
import {
    BellIcon,
    ChevronDownIcon,
    MoreIcon,
    PanelIcon,
    PauseIcon,
    PlayIcon,
    RefreshIcon,
    SearchIcon,
    SlidersIcon,
} from "./Icons";

interface Props {
    total: number;

    search: string;
    onSearchChange: (value: string) => void;

    autoRefresh: boolean;
    onToggleAutoRefresh: () => void;

    refreshing: boolean;
    onRefresh: () => void;

    leagues: string[];
    markets: string[];
    league: string;
    market: string;
    onLeagueChange: (value: string) => void;
    onMarketChange: (value: string) => void;
    onResetFilters: () => void;
}

export default function ValueBetsToolbar(props: Props) {
    const [filtersOpen, setFiltersOpen] = useState(false);
    const filtersRef = useRef<HTMLDivElement>(null);
    const filtersActive = Boolean(props.league || props.market);

    // Закрываем попап фильтров по клику снаружи и по Escape
    useEffect(() => {
        if (!filtersOpen) return;
        const onDown = (e: MouseEvent) => {
            if (filtersRef.current && !filtersRef.current.contains(e.target as Node)) setFiltersOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setFiltersOpen(false);
        };
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [filtersOpen]);

    const toggleFilters = () => setFiltersOpen((o) => !o);

    return (
        <div className="vb-toolbar">
            <div className="vb-toolbar__left">
                <h1 className="vb-title">+EV</h1>
                <div className="vb-tabs" role="tablist">
                    <button type="button" role="tab" aria-selected="true" className="vb-tab vb-tab--active">
                        Pre-Match <span className="vb-tab__count">{props.total}</span>
                    </button>
                    {/* Live — позже */}
                    <button type="button" role="tab" aria-selected="false" className="vb-tab" disabled title="Coming soon">
                        Live
                    </button>
                </div>
            </div>

            <div className="vb-toolbar__right">
                <form className="vb-search" role="search" onSubmit={(e) => e.preventDefault()}>
                    <SearchIcon size={20} />
                    <input
                        type="search"
                        placeholder="Search"
                        aria-label="Search by event name"
                        value={props.search}
                        onChange={(e) => props.onSearchChange(e.target.value)}
                    />
                </form>

                <button
                    type="button"
                    className={`vb-icon-btn${props.autoRefresh ? " vb-icon-btn--on" : ""}`}
                    onClick={props.onToggleAutoRefresh}
                    aria-pressed={props.autoRefresh}
                    title={props.autoRefresh ? "Pause auto-update" : "Start auto-update"}
                >
                    {props.autoRefresh ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
                </button>

                <div className="vb-filter" ref={filtersRef}>
                    <div className="vb-split">
                        <button
                            type="button"
                            className="vb-icon-btn vb-split__main"
                            onClick={toggleFilters}
                            aria-expanded={filtersOpen}
                            title="Filters"
                        >
                            <SlidersIcon size={18} />
                        </button>
                        <button
                            type="button"
                            className="vb-icon-btn vb-split__chevron"
                            onClick={toggleFilters}
                            aria-expanded={filtersOpen}
                            aria-label="Open filters"
                        >
                            <ChevronDownIcon size={16} />
                        </button>
                    </div>
                    {filtersActive && <span className="vb-dot" aria-hidden="true" />}

                    {filtersOpen && (
                        <div className="vb-popover">
                            <label className="vb-field">
                                <span>League</span>
                                <select value={props.league} onChange={(e) => props.onLeagueChange(e.target.value)}>
                                    <option value="">All leagues</option>
                                    {props.leagues.map((l) => (
                                        <option key={l} value={l}>
                                            {l}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="vb-field">
                                <span>Market</span>
                                <select value={props.market} onChange={(e) => props.onMarketChange(e.target.value)}>
                                    <option value="">All markets</option>
                                    {props.markets.map((m) => (
                                        <option key={m} value={m}>
                                            {m}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <button
                                type="button"
                                className="vb-reset"
                                onClick={props.onResetFilters}
                                disabled={!filtersActive}
                            >
                                Reset filters
                            </button>
                        </div>
                    )}
                </div>

                {/* Заглушка */}
                <button type="button" className="vb-icon-btn" title="Notifications">
                    <BellIcon size={18} />
                </button>

                <button
                    type="button"
                    className={`vb-icon-btn${props.refreshing ? " vb-icon-btn--spinning" : ""}`}
                    onClick={props.onRefresh}
                    disabled={props.refreshing}
                    title="Update"
                >
                    <RefreshIcon size={18} />
                </button>

                {/* Заглушка */}
                <button type="button" className="vb-icon-btn" title="More">
                    <MoreIcon size={18} />
                </button>

                {/* Заглушка */}
                <button type="button" className="vb-icon-btn vb-icon-btn--accent" title="Panel">
                    <PanelIcon size={18} />
                </button>
            </div>
        </div>
    );
}
