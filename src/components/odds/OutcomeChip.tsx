import React from 'react';
import type { OutcomeSelection } from './types';
import { formatParametr, formatPrice } from './utils';

interface OutcomeChipProps {
  outcome: OutcomeSelection;
  onSelect?: (outcome: OutcomeSelection) => void;
  /** Скрыть параметр в самом бейдже — используется, когда он уже показан
   * меткой линии (MarketCard группирует исходы с одинаковым parametr). */
  hideParametr?: boolean;
}

/**
 * Один исход — визуально это .badge из вашей TournamentList.css, только
 * кликабельный и с ценой, выделенной акцентным цветом (как ссылка
 * "View events" у турнира). parametr === 0 трактуется как "параметра нет".
 */
export function OutcomeChip({ outcome, onSelect, hideParametr }: OutcomeChipProps) {
  const hasParametr = !hideParametr && outcome.parametr !== 0;

  return (
    <button type="button" className="badge badge--outcome" onClick={() => onSelect?.(outcome)}>
      <span className="badge__label">
        {outcome.outcome_name}
        {hasParametr && ` ${formatParametr(outcome.parametr)}`}
      </span>
      <span className="badge__price">{formatPrice(outcome.price)}</span>
    </button>
  );
}
