import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import '../../sportsBook/bestOdds/BestOddsList.css';
import './BestOddsLiveList.css';
import type { BestODD } from '../../../common/store/BestOddsResponse';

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
const collectMarkets = (rows: BestODD[]): MarketOption[] => {
    const counts = new Map<string, number>();
    for (const row of rows) {
        if (!row.market_config) continue;
        counts.set(row.market_config, (counts.get(row.market_config) ?? 0) + 1);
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

/** Провайдеры, у которых цена равна максимальной; основной букмекер — первым. */
const providersOf = (odd: BestODD): string[] => {
    const list = odd.all_providers ?? [];
    if (list.length === 0) return odd.bet_provider ? [odd.bet_provider] : [];
    return [...list].sort(
        (a, b) =>
            Number(b === odd.bet_provider) - Number(a === odd.bet_provider) ||
            a.localeCompare(b),
    );
};

/* ─────────────── card ─────────────── */

const BestOddLiveCard: React.FC<{ odd: BestODD }> = ({ odd }) => {
    const providers = providersOf(odd);

    return (
        <article className="bl-card bll-card">
            <div className="bl-card__top">
                <span className="bll-card__head">
                    <span className="bll-live">
                        <span className="bll-live__dot" aria-hidden="true" />
                        Live
                    </span>
                    <span className="bl-card__tournament bll-card__tournament">{odd.tournament_name}</span>
                </span>
                <time className="bl-card__time" dateTime={odd.start_time}>
                    {formatTime(odd.start_time)}
                </time>
            </div>

            <h3 className="bl-card__event">{odd.event_name}</h3>

            <div className="bl-card__market">
                <span className="bl-card__selection">
                    {odd.selection_kind}
                    {odd.line !== 0 && <span className="bl-card__line"> {odd.line}</span>}
                </span>
                <span className="bl-card__config">{odd.market_config}</span>
            </div>

            <div className="bl-card__price-row">
                <div className="bl-card__price-box">
                    <span className="bl-card__price-label">Best price</span>
                    <span className="bl-card__price">{odd.max_price.toFixed(2)}</span>
                </div>
                <span className="bl-card__provider">{odd.bet_provider}</span>
            </div>

            {providers.length > 0 && (
                <p className="bll-card__providers" title={providers.join(', ')}>
                    {providers.join(' · ')}
                </p>
            )}

            <div className="bl-card__links">
                <Link className="bl-card__link" to={`/calculators/kelly/${odd.max_price}/${odd.fixture_id}/${odd.outcome_id}/${odd.bet_provider}`}>
                    Kelly
                </Link>
                <Link className="bl-card__link" to={`/calculators/expectedValue/${odd.max_price}/${odd.fixture_id}/${odd.outcome_id}/${odd.bet_provider}`}>
                    Expected value
                </Link>
                <Link
                    className="bl-card__link"
                    to={`/betform/${odd.fixture_id}/${odd.outcome_id}/${odd.bet_provider}/${odd.max_price}`}
                >
                    Bet
                </Link>
            </div>

            {odd.bet_slip ? (
                <a
                    className="bll-card__betslip"
                    href={odd.bet_slip}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Link
                </a>
            ) : (
                <span className="bll-card__betslip bll-card__betslip--disabled" aria-disabled="true">
                    Link
                </span>
            )}
        </article>
    );
};

/* ─────────────── list ─────────────── */

export interface BestOddsLiveListProps {
    odds: BestODD[];
}

const BestOddsLiveList: React.FC<BestOddsLiveListProps> = ({ odds }) => {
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
        <div className="bl">
            <div className="bl__panel">
                <div className="bl__markets" role="group" aria-label="Market">
                    {markets.map((m) => (
                        <button
                            key={m.config}
                            type="button"
                            className={`bl-chip${m.config === activeMarket ? ' bl-chip--active' : ''}`}
                            aria-pressed={m.config === activeMarket}
                            onClick={() => selectMarket(m.config)}
                        >
                            <span className="bl-chip__name">{m.config}</span>
                            <span className="bl-chip__count">{m.count}</span>
                        </button>
                    ))}
                </div>

                <div className="bl__filters">
                    <input
                        className="bl__search"
                        type="search"
                        placeholder="Search event"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <select
                        className="bl__select"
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

                    <span className="bl__count">
                        {visible.length.toLocaleString('en-US')}{' '}
                        {visible.length === 1 ? 'line' : 'lines'}
                    </span>
                </div>
            </div>

            {visible.length === 0 ? (
                <p className="bl__empty">No live lines match these filters.</p>
            ) : (
                <div className="bl__grid">
                    {visible.map((odd) => (
                        <BestOddLiveCard key={odd.id} odd={odd} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default BestOddsLiveList;
