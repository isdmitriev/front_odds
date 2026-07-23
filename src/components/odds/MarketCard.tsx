import React, { useMemo } from 'react';
import type { Market, OutcomeSelection } from './types';
import { OutcomeChip } from './OutcomeChip';
import { formatParametr } from './utils';

interface MarketCardProps {
  market: Market;
  onSelectOutcome?: (market: Market, outcome: OutcomeSelection) => void;
}

/**
 * Группирует исходы по parametr — нужно для рынков с несколькими линиями
 * (тотал 2.5 / 3.5 / 4.5, фора -1.5 / +1.5 и т.д.), чтобы Over/Under одной
 * линии не перемешивались с другой. Для moneyline/win-coin (все parametr = 0)
 * получится одна группа — тогда линию не подписываем, ведёт себя как раньше.
 */
function groupByLine(outcomes: OutcomeSelection[]) {
  const groups = new Map<number, OutcomeSelection[]>();
  outcomes.forEach((outcome) => {
    const bucket = groups.get(outcome.parametr) ?? [];
    bucket.push(outcome);
    groups.set(outcome.parametr, bucket);
  });
  return Array.from(groups.entries()).sort(([a], [b]) => a - b);
}

export function MarketCard({ market, onSelectOutcome }: MarketCardProps) {
  const lines = useMemo(() => groupByLine(market.outcomes), [market.outcomes]);
  const isSingleLine = lines.length <= 1;

  return (
    <div className="market-row">
      <div className="market-row__main">
        <span className="market-row__category">{market.market_conf}</span>
        {market.market_name && <span className="market-row__name">{market.market_name}</span>}
      </div>

      {isSingleLine ? (
        <div className="market-row__badges">
          {market.outcomes.map((outcome) => (
            <OutcomeChip
              key={outcome.id}
              outcome={outcome}
              onSelect={(o) => onSelectOutcome?.(market, o)}
            />
          ))}
        </div>
      ) : (
        <div className="market-row__lines">
          {lines.map(([parametr, outcomes]) => (
            <div className="market-row__line" key={parametr}>
              <span className="market-row__line-label">{formatParametr(parametr)}</span>
              <div className="market-row__badges">
                {outcomes.map((outcome) => (
                  <OutcomeChip
                    key={outcome.id}
                    outcome={outcome}
                    hideParametr
                    onSelect={(o) => onSelectOutcome?.(market, o)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
