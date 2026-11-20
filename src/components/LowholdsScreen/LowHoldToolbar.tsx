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

export type LowHoldTab = "prematch" | "live";

/** Попап, который закрывается по клику снаружи и по Escape. */
function usePopover() {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const onDown = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    return { open, setOpen, ref };
}

interface Props {
    tab: LowHoldTab;
    onTabChange: (tab: LowHoldTab) => void;
    prematchCount: number;
    liveCount: number;

    books: string[];
    creditBook: string;
    onCreditBookChange: (book: string) => void;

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

export default function LowHoldToolbar(props: Props) {
    const filters = usePopover();
    const filtersActive = Boolean(props.league || props.market);

    return (
        <div className="vb-toolbar">
            <div className="vb-toolbar__left">
                <h1 className="vb-title">Low Hold</h1>

                <label className={`lh-credit${props.creditBook ? " lh-credit--active" : ""}`}>
                    <select
                        value={props.creditBook}
                        onChange={(e) => props.onCreditBookChange(e.target.value)}
                        aria-label="Credit book"
                    >
                        <option value="">Select your credit book</option>
                        {props.books.map((b) => (
                            <option key={b} value={b}>
                                {b}
                            </option>
                        ))}
                    </select>
                    <ChevronDownIcon size={16} />
                </label>

                <div className="vb-tabs" role="tablist">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={props.tab === "prematch"}
                        className={`vb-tab${props.tab === "prematch" ? " vb-tab--active" : ""}`}
                        onClick={() => props.onTabChange("prematch")}
                    >
                        Pre-Match <span className="vb-tab__count">{props.prematchCount}</span>
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={props.tab === "live"}
                        className={`vb-tab${props.tab === "live" ? " vb-tab--active" : ""}`}
                        onClick={() => props.onTabChange("live")}
                    >
                        Live <span className="vb-tab__count">{props.liveCount}</span>
                    </button>
                </div>
            </div>

            <div className="vb-toolbar__right">
                <form className="vb-search lh-search" role="search" onSubmit={(e) => e.preventDefault()}>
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

                <div className="vb-filter" ref={filters.ref}>
                    <div className="vb-split">
                        <button
                            type="button"
                            className="vb-icon-btn vb-split__main"
                            onClick={() => filters.setOpen((o) => !o)}
                            aria-expanded={filters.open}
                            title="Filters"
                        >
                            <SlidersIcon size={18} />
                        </button>
                        <button
                            type="button"
                            className="vb-icon-btn vb-split__chevron"
                            onClick={() => filters.setOpen((o) => !o)}
                            aria-expanded={filters.open}
                            aria-label="Open filters"
                        >
                            <ChevronDownIcon size={16} />
                        </button>
                    </div>
                    {filtersActive && <span className="vb-dot" aria-hidden="true" />}

                    {filters.open && (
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
