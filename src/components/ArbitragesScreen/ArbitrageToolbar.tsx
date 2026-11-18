import React, { useEffect, useRef, useState } from "react";
import {
    BellIcon,
    ChevronDownIcon,
    GraduationCapIcon,
    MoreIcon,
    PanelIcon,
    PauseIcon,
    PinIcon,
    PlayIcon,
    RefreshIcon,
    SearchIcon,
    SlidersIcon,
} from "./Icons";

export type ArbTab = "prematch" | "live";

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
    tab: ArbTab;
    onTabChange: (tab: ArbTab) => void;
    prematchCount: number;
    liveCount: number;

    books: string[];
    pinnedBook: string;
    onPinBook: (book: string) => void;

    search: string;
    onSearchChange: (value: string) => void;

    bank: number;
    onBankChange: (value: number) => void;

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

export default function ArbitrageToolbar(props: Props) {
    const filters = usePopover();
    const pin = usePopover();
    const filtersActive = Boolean(props.league || props.market);

    // Поле банка: держим текст отдельно, чтобы можно было стереть и ввести заново
    const [bankText, setBankText] = useState(String(props.bank));
    const onBankInput = (value: string) => {
        setBankText(value);
        const n = parseFloat(value.replace(",", "."));
        if (Number.isFinite(n) && n > 0) props.onBankChange(n);
    };

    return (
        <div className="vb-toolbar">
            <div className="vb-toolbar__left">
                <h1 className="vb-title">Arbitrage</h1>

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

                <div className="vb-filter" ref={pin.ref}>
                    <button
                        type="button"
                        className={`arb-tool-btn${props.pinnedBook ? " arb-tool-btn--active" : ""}`}
                        onClick={() => pin.setOpen((o) => !o)}
                        aria-expanded={pin.open}
                        title="Show only arbitrages with this book"
                    >
                        <PinIcon size={16} />
                        <span className="arb-tool-btn__label">{props.pinnedBook || "Pin Book"}</span>
                    </button>

                    {pin.open && (
                        <div className="vb-popover vb-popover--left arb-book-list">
                            <button
                                type="button"
                                className={`arb-book-option${!props.pinnedBook ? " arb-book-option--active" : ""}`}
                                onClick={() => {
                                    props.onPinBook("");
                                    pin.setOpen(false);
                                }}
                            >
                                All books
                            </button>
                            {props.books.map((b) => (
                                <button
                                    type="button"
                                    key={b}
                                    className={`arb-book-option${props.pinnedBook === b ? " arb-book-option--active" : ""}`}
                                    onClick={() => {
                                        props.onPinBook(b);
                                        pin.setOpen(false);
                                    }}
                                >
                                    {b}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Заглушка */}
                <button type="button" className="vb-icon-btn arb-icon-btn--square" title="Learn">
                    <GraduationCapIcon size={18} />
                </button>
            </div>

            <div className="vb-toolbar__right">
                <form className="vb-search arb-search" role="search" onSubmit={(e) => e.preventDefault()}>
                    <SearchIcon size={20} />
                    <input
                        type="search"
                        placeholder="Search"
                        aria-label="Search by event name"
                        value={props.search}
                        onChange={(e) => props.onSearchChange(e.target.value)}
                    />
                </form>

                <label className="arb-bank" title="Bank">
                    <span>$</span>
                    <input
                        type="text"
                        inputMode="decimal"
                        aria-label="Bank"
                        value={bankText}
                        onChange={(e) => onBankInput(e.target.value)}
                        onBlur={() => setBankText(String(props.bank))}
                    />
                </label>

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
