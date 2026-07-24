import React, { useMemo, useState } from 'react';
import type { EventOddFront, Market, OutcomeSelection } from './types';
import { MarketCard } from './MarketCard';
import { formatStartTime } from './utils';
import './EventOddsCard.css';

interface EventOddsCardProps {
  event: EventOddFront;
  /** Коллбэк на выбор конкретного исхода — например, для сборки бетслипа */
  onSelectOutcome?: (market: Market, outcome: OutcomeSelection) => void;
}

const ALL = '__all__';

/** Сортировка рынков: сначала по провайдеру (bet_provider), внутри
 * провайдера — по человекочитаемому названию рынка (market_name,
 * с фолбэком на market_conf, если market_name не задан). */
function sortMarkets(markets: Market[]): Market[] {
  return [...markets].sort((a, b) => {
    const providerCompare = a.bet_provider.localeCompare(b.bet_provider);
    if (providerCompare !== 0) return providerCompare;
    const nameA = a.market_name ?? a.market_conf;
    const nameB = b.market_name ?? b.market_conf;
    return nameA.localeCompare(nameB);
  });
}

function marketLabel(market: Market): string {
  return market.market_name ?? market.market_conf;
}

/**
 * Родительский контейнер для события: EventOddFront -> список Market -> список OutcomeSelection.
 * Ширина и оформление совпадают с TournamentList (max-width 340px, тот же
 * набор токенов), рынки идут одной колонкой вниз — как строки турниров.
 */
export function EventOddsCard({ event, onSelectOutcome }: EventOddsCardProps) {
  const [provider, setProvider] = useState(ALL);
  const [marketName, setMarketName] = useState(ALL);

  const sortedMarkets = useMemo(() => sortMarkets(event.markets), [event.markets]);

  const providers = useMemo(
    () => Array.from(new Set(event.markets.map((m) => m.bet_provider))).sort(),
    [event.markets],
  );

  const marketNames = useMemo(
    () => Array.from(new Set(event.markets.map(marketLabel))).sort(),
    [event.markets],
  );

  const filteredMarkets = useMemo(
    () =>
      sortedMarkets.filter(
        (m) =>
          (provider === ALL || m.bet_provider === provider) &&
          (marketName === ALL || marketLabel(m) === marketName),
      ),
    [sortedMarkets, provider, marketName],
  );

  return (
    <div className="odds-list">
      <div className="odds-list__header">
        <span className="odds-list__eyebrow">{event.tournament_name}</span>
        <span className="odds-list__title">{event.event_name}</span>
        <span className="odds-list__meta">{formatStartTime(event.start_time)}</span>
      </div>

      <div className="odds-list__filters">
        <select
          className="odds-list__select"
          value={provider}
          onChange={(e) => setProvider(e.target.value)}
        >
          <option value={ALL}>Все конторы</option>
          {providers.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          className="odds-list__select"
          value={marketName}
          onChange={(e) => setMarketName(e.target.value)}
        >
          <option value={ALL}>Все рынки</option>
          {marketNames.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      {filteredMarkets.map((market) => (
        <MarketCard
          key={`${market.bet_provider}-${market.market_conf}`}
          market={market}
          onSelectOutcome={onSelectOutcome}
        />
      ))}

      {filteredMarkets.length === 0 && (
        <p className="odds-list__empty">Нет рынков под выбранный фильтр.</p>
      )}
    </div>
  );
}
