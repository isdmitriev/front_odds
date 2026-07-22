import React from 'react';
import './OddMarket.css';

export interface Outcome {
  outcomeName: string;
  parametr: number;
  price: number;
}

export interface OddMarkets {
  market_conf: string;
  outcomes: Outcome[];
}

const formatPrice = (value: number) => value.toFixed(2);

const formatParametr = (value: number) => (value % 1 === 0 ? value.toFixed(1) : value.toString());

const formatMarketLabel = (marketConf: string) =>
  marketConf
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' · ');

// Группируем исходы по параметру (линии), чтобы для одной линии
// вывести пару Over/Under в одной строке
const groupByParametr = (outcomes: Outcome[]) => {
  const groups = new Map<number, Outcome[]>();

  outcomes.forEach((outcome) => {
    const group = groups.get(outcome.parametr) ?? [];
    group.push(outcome);
    groups.set(outcome.parametr, group);
  });

  return Array.from(groups.entries()).sort(([a], [b]) => a - b);
};

const OddMarket: React.FC<OddMarkets> = ({ market_conf, outcomes }) => {
  const groupedOutcomes = groupByParametr(outcomes);

  return (
    <div className="market-card">
      <div className="market-card__header">{formatMarketLabel(market_conf)}</div>

      <div className="market-card__list">
        {groupedOutcomes.map(([parametr, group]) => (
          <div className="market-line" key={parametr}>
            <span className="market-line__parametr">{formatParametr(parametr)}</span>

            <div className="market-line__outcomes">
              {group.map((outcome, index) => (
                <div className="market-row" key={`${outcome.outcomeName}-${index}`}>
                  <span className="market-row__name">{outcome.outcomeName}</span>
                  <span className="market-row__price">{formatPrice(outcome.price)}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OddMarket;
