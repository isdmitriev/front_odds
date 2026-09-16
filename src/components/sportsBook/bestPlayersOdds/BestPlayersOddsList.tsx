import React, {useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import './BestPlayersOddsList.css';
import type {BestPlayerODD} from "../../../common/BestPlayersOddsResponse";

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
const collectMarkets = (rows: BestPlayerODD[]): MarketOption[] => {
    const counts = new Map<string, number>();
    for (const row of rows) {
        if (!row.market_config) continue;
        counts.set(row.market_config, (counts.get(row.market_config) ?? 0) + 1);
    }
    return Array.from(counts, ([config, count]) => ({config, count})).sort(
        (a, b) => b.count - a.count || a.config.localeCompare(b.config),
    );
};

/** По умолчанию самый населённый рынок. */
const defaultMarket = (markets: MarketOption[]): string =>
    markets.length === 0 ? '' : markets[0].config;

/** Заглушка пути для кнопки Bet — заменить на реальный маршрут. */
const buildBetPath = (odd: BestPlayerODD): string =>
    `/bet-placeholder/${odd.fixture_id}/${odd.outcome_id}/${odd.bet_provider}/${odd.max_price}/${encodeURIComponent(odd.player)}`;

/* ─────────────── card ─────────────── */

const BestPlayerOddCard: React.FC<{ odd: BestPlayerODD }> = ({odd}) => (
    <article className="bpl-card">
        <div className="bpl-card__top">
            <span className="bpl-card__tournament">{odd.tournament_name}</span>
            <time className="bpl-card__time" dateTime={odd.start_time}>
                {formatTime(odd.start_time)}
            </time>
        </div>

        <h3 className="bpl-card__event">{odd.event_name}</h3>

        <span className="bpl-card__player">{odd.player}</span>

        <div className="bpl-card__market">
            <span className="bpl-card__selection">
                {odd.selection_kind}
                {odd.line !== 0 && <span className="bpl-card__line"> {odd.line}</span>}
            </span>
            <span className="bpl-card__config">{odd.market_config}</span>
        </div>

        <div className="bpl-card__price-row">
            <div className="bpl-card__price-box">
                <span className="bpl-card__price-label">Best price</span>
                <span className="bpl-card__price">{odd.max_price.toFixed(2)}</span>
            </div>
            <span className="bpl-card__provider">{odd.bet_provider}</span>
        </div>
        <div className="bpl-card__links">
            <Link className="bpl-card__link" to={`/calculators/kelly/${odd.max_price}/${odd.fixture_id}/${odd.outcome_id}/${odd.bet_provider}`}>
                Kelly
            </Link>
            <Link className="bpl-card__link" to={`/calculators/expectedValue/${odd.max_price}/${odd.fixture_id}/${odd.outcome_id}/${odd.bet_provider}`}>
                Expected value
            </Link>
        </div>


        {odd.bet_slip && (
            <a
                className="bpl-card__betslip"
                href={odd.bet_slip}
                target="_blank"
                rel="noopener noreferrer"
            >
                View betslip
            </a>
        )}

        <Link className="bpl-card__bet" to={buildBetPath(odd)}>
            Bet
        </Link>
    </article>
);

/* ─────────────── list ─────────────── */

export interface BestPlayersOddsListProps {
    odds: BestPlayerODD[];
}

const BestPlayersOddsList: React.FC<BestPlayersOddsListProps> = ({odds}) => {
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
            if (row.market_config === activeMarket && row.tournament_name) {
                set.add(row.tournament_name);
            }
        }
        return Array.from(set).sort((a, b) => a.localeCompare(b));
    }, [odds, activeMarket]);

    const visible = useMemo(() => {
        const needle = search.trim().toLowerCase();

        return odds
            .filter((row) => {
                if (row.market_config !== activeMarket) return false;
                if (tournament && row.tournament_name !== tournament) return false;
                if (
                    needle &&
                    !row.player.toLowerCase().includes(needle) &&
                    !row.tournament_name.toLowerCase().includes(needle)
                ) {
                    return false;
                }
                return true;
            })
            .sort(
                (a, b) =>
                    new Date(a.start_time).getTime() - new Date(b.start_time).getTime() ||
                    a.player.localeCompare(b.player),
            );
    }, [odds, activeMarket, tournament, search]);

    const selectMarket = (config: string) => {
        setMarket(config);
        setTournament(ALL_TOURNAMENTS);
    };

    return (
        <div className="bpl">
            <div className="bpl__panel">
                <div className="bpl__markets" role="group" aria-label="Market">
                    {markets.map((m) => (
                        <button
                            key={m.config}
                            type="button"
                            className={`bpl-chip${m.config === activeMarket ? ' bpl-chip--active' : ''}`}
                            aria-pressed={m.config === activeMarket}
                            onClick={() => selectMarket(m.config)}
                        >
                            <span className="bpl-chip__name">{m.config}</span>
                            <span className="bpl-chip__count">{m.count}</span>
                        </button>
                    ))}
                </div>

                <div className="bpl__filters">
                    <input
                        className="bpl__search"
                        type="search"
                        placeholder="Search player or tournament"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <select
                        className="bpl__select"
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

                    <span className="bpl__count">
                        {visible.length.toLocaleString('en-US')}{' '}
                        {visible.length === 1 ? 'line' : 'lines'}
                    </span>
                </div>
            </div>

            {visible.length === 0 ? (
                <p className="bpl__empty">No lines match these filters.</p>
            ) : (
                <div className="bpl__grid">
                    {visible.map((odd) => (
                        <BestPlayerOddCard key={odd.id} odd={odd}/>
                    ))}
                </div>
            )}
        </div>
    );
};

export default BestPlayersOddsList;
