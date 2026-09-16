import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import './EventOddsList.css';
import {EventODD} from "../eventOdd";

/* ─────────────── helpers ─────────────── */

const formatTime = (iso: string): string => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    });
};

const ALL_TOURNAMENTS = '';

interface MarketOption {
    config: string;
    count: number;
}

/** Рынки строятся из того, что реально пришло: значение + число строк. */
const collectMarkets = (rows: EventODD[]): MarketOption[] => {
    const counts = new Map<string, number>();
    for (const row of rows) {
        if (!row.market_kind) continue;
        counts.set(row.market_kind, (counts.get(row.market_kind) ?? 0) + 1);
    }
    return Array.from(counts, ([config, count]) => ({ config, count })).sort(
        (a, b) => b.count - a.count || a.config.localeCompare(b.config),
    );
};

/** По умолчанию мани-лайн; если его нет — самый населённый рынок. */
const defaultMarket = (markets: MarketOption[]): string => {
    if (markets.length === 0) return '';
    const moneyline = markets.find((m) => m.config.toLowerCase().startsWith('1x2'));
    return (moneyline ?? markets[0]).config;
};

/** Заглушка пути для кнопки Bet — заменить на реальный маршрут. */
const buildBetPath = (odd: EventODD): string =>
    `/betform/${odd.fixture_id}/${odd.outcome_id}/${odd.bet_provider}/${odd.price}`;

/* ─────────────── card ─────────────── */

const EventOddCard: React.FC<{ odd: EventODD }> = ({ odd }) => (
    <article className="eol-card">
        <div className="eol-card__top">
            <span className="eol-card__tournament">{odd.tournament_name}</span>
            <time className="eol-card__time" dateTime={odd.start_time}>
                {formatTime(odd.start_time)}
            </time>
        </div>

        <h3 className="eol-card__event">{odd.event_name}</h3>

        <div className="eol-card__market">
            <span className="eol-card__selection">
                {odd.selection_kind}
                {odd.line !== 0 && <span className="eol-card__line"> {odd.line}</span>}
            </span>
            <span className="eol-card__config">{odd.market_kind}</span>
        </div>

        <div className="eol-card__price-row">
            <div className="eol-card__price-box">
                <span className="eol-card__price-label">Price</span>
                <span className="eol-card__price">{odd.price.toFixed(2)}</span>
            </div>
            <span className="eol-card__provider">{odd.bet_provider}</span>
        </div>

        <div className="eol-card__links">
            <Link className="eol-card__link" to={`/calculators/kelly/${odd.price}/${odd.fixture_id}/${odd.outcome_id}/${odd.bet_provider}`}>
                Kelly
            </Link>
            <Link className="eol-card__link" to={`/calculators/expectedValue/${odd.price}/${odd.fixture_id}/${odd.outcome_id}/${odd.bet_provider}`}>
                Expected value
            </Link>
        </div>

        {odd.bet_slip && (
            <a
                className="eol-card__betslip"
                href={odd.bet_slip}
                target="_blank"
                rel="noopener noreferrer"
            >
                View betslip
            </a>
        )}

        <Link className="eol-card__bet" to={buildBetPath(odd)}>
            Bet
        </Link>
    </article>
);

/* ─────────────── list ─────────────── */

export interface EventOddsListProps {
    odds: EventODD[];
}

const EventOddsList: React.FC<EventOddsListProps> = ({ odds }) => {
    const markets = useMemo(() => collectMarkets(odds), [odds]);

    const [market, setMarket] = useState<string | null>(null);
    const [tournament, setTournament] = useState(ALL_TOURNAMENTS);
    const [search, setSearch] = useState('');

    /** null означает «выбор ещё не делали» — берём дефолт из данных. */
    const activeMarket = market ?? defaultMarket(markets);

    /** Турниры показываем только те, что есть внутри выбранного рынка. */
    const tournaments = useMemo(() => {
        const set = new Set<string>();
        for (const row of odds) {
            if (row.market_kind === activeMarket && row.tournament_name) {
                set.add(row.tournament_name);
            }
        }
        return Array.from(set).sort((a, b) => a.localeCompare(b));
    }, [odds, activeMarket]);

    const visible = useMemo(() => {
        const needle = search.trim().toLowerCase();

        return odds
            .filter((row) => {
                if (row.market_kind !== activeMarket) return false;
                if (tournament && row.tournament_name !== tournament) return false;
                if (needle && !row.event_name.toLowerCase().includes(needle)) return false;
                return true;
            })
            .sort(
                (a, b) =>
                    new Date(a.start_time).getTime() - new Date(b.start_time).getTime() ||
                    a.event_name.localeCompare(b.event_name),
            );
    }, [odds, activeMarket, tournament, search]);

    const selectMarket = (config: string) => {
        setMarket(config);
        setTournament(ALL_TOURNAMENTS);
    };

    return (
        <div className="eol">
            <div className="eol__panel">
                <div className="eol__markets" role="group" aria-label="Market">
                    {markets.map((m) => (
                        <button
                            key={m.config}
                            type="button"
                            className={`eol-chip${m.config === activeMarket ? ' eol-chip--active' : ''}`}
                            aria-pressed={m.config === activeMarket}
                            onClick={() => selectMarket(m.config)}
                        >
                            <span className="eol-chip__name">{m.config}</span>
                            <span className="eol-chip__count">{m.count}</span>
                        </button>
                    ))}
                </div>

                <div className="eol__filters">
                    <input
                        className="eol__search"
                        type="search"
                        placeholder="Search event"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <select
                        className="eol__select"
                        value={tournament}
                        onChange={(e) => setTournament(e.target.value)}
                        aria-label="Tournament"
                    >
                        <option value={ALL_TOURNAMENTS}>All tournaments</option>
                        {tournaments.map((name) => (
                            <option key={name} value={name}>
                                {name}
                            </option>
                        ))}
                    </select>

                    <span className="eol__count">
                        {visible.length.toLocaleString('en-US')}{' '}
                        {visible.length === 1 ? 'line' : 'lines'}
                    </span>
                </div>
            </div>

            {visible.length === 0 ? (
                <p className="eol__empty">No lines match these filters.</p>
            ) : (
                <div className="eol__grid">
                    {visible.map((odd) => (
                        <EventOddCard key={odd.id} odd={odd} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default EventOddsList;
