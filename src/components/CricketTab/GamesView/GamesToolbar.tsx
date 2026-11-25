import React, { useEffect, useRef, useState } from "react";
import { ChevronDownIcon, PauseIcon, PlayIcon, RefreshIcon, SearchIcon, SlidersIcon } from "./Icons";

export type GamesTab = "prematch" | "live";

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
    tab: GamesTab;
    onTabChange: (tab: GamesTab) => void;
    prematchCount: number;
    liveCount: number;

    search: string;
    onSearchChange: (value: string) => void;

    /** Дата матча в формате YYYY-MM-DD; "" — все даты */
    date: string;
    onDateChange: (value: string) => void;

    tournaments: string[];
    tournament: string;
    onTournamentChange: (value: string) => void;

    autoRefresh: boolean;
    onToggleAutoRefresh: () => void;
    refreshing: boolean;
    onRefresh: () => void;
}

export default function GamesToolbar(props: Props) {
    const filters = usePopover();
    const filtersActive = Boolean(props.tournament);

    return (
        <div className="vb-toolbar">
            <div className="vb-toolbar__left">
                <h1 className="vb-title">Games</h1>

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
                <form className="vb-search gm-search" role="search" onSubmit={(e) => e.preventDefault()}>
                    <SearchIcon size={20} />
                    <input
                        type="search"
                        placeholder="Search"
                        aria-label="Search by event or team"
                        value={props.search}
                        onChange={(e) => props.onSearchChange(e.target.value)}
                    />
                </form>

                <div className={`gm-date${props.date ? " gm-date--active" : ""}`}>
                    <input
                        type="date"
                        aria-label="Match date"
                        value={props.date}
                        onChange={(e) => props.onDateChange(e.target.value)}
                    />
                    {props.date && (
                        <button
                            type="button"
                            className="gm-date__clear"
                            onClick={() => props.onDateChange("")}
                            aria-label="All dates"
                            title="All dates"
                        >
                            ×
                        </button>
                    )}
                </div>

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
                                <span>Tournament</span>
                                <select
                                    value={props.tournament}
                                    onChange={(e) => props.onTournamentChange(e.target.value)}
                                >
                                    <option value="">All tournaments</option>
                                    {props.tournaments.map((t) => (
                                        <option key={t} value={t}>
                                            {t}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <button
                                type="button"
                                className="vb-reset"
                                onClick={() => props.onTournamentChange("")}
                                disabled={!filtersActive}
                            >
                                Reset filters
                            </button>
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    className={`vb-icon-btn${props.refreshing ? " vb-icon-btn--spinning" : ""}`}
                    onClick={props.onRefresh}
                    disabled={props.refreshing}
                    title="Update"
                >
                    <RefreshIcon size={18} />
                </button>
            </div>
        </div>
    );
}
