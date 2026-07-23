import React from 'react';
import type { EventOddFront, Market, OutcomeSelection } from './types';
import { MarketCard } from './MarketCard';
import { formatStartTime } from './utils';
import './EventOddsCard.css';

interface EventOddsCardProps {
  event: EventOddFront;
  /** Коллбэк на выбор конкретного исхода — например, для сборки бетслипа */
  onSelectOutcome?: (market: Market, outcome: OutcomeSelection) => void;
}

/**
 * Родительский контейнер для события: EventOddFront -> список Market -> список OutcomeSelection.
 * Ширина и оформление совпадают с TournamentList (max-width 340px, тот же
 * набор токенов), рынки идут одной колонкой вниз — как строки турниров.
 */
export function EventOddsCard({ event, onSelectOutcome }: EventOddsCardProps) {
  return (
    <div className="odds-list">
      <div className="odds-list__header">
        <span className="odds-list__eyebrow">{event.tournament_name}</span>
        <span className="odds-list__title">{event.event_name}</span>
        <span className="odds-list__meta">{formatStartTime(event.start_time)}</span>
      </div>

      {event.markets.map((market) => (
        <MarketCard
          key={`${market.bet_provider}-${market.market_conf}`}
          market={market}
          onSelectOutcome={onSelectOutcome}
        />
      ))}
    </div>
  );
}
