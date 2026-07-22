import {OddThreeWay} from "./components/odd-three-way";
import {OddMarkets} from "./components/OddMarket";
import {Tournament} from "./components/tournaments/TournamentList";
import {Event} from "./components/events/event";
// Тестовые данные для Odd (три исхода: П1 / Х / П2)
export const mockThreeWayOdds: OddThreeWay[] = [
  { home: 2.15, draw: 3.4, away: 3.2 },
  { home: 1.65, draw: 3.9, away: 4.8 },
  { home: 4.5, draw: 3.7, away: 1.75 },
];

// Тестовые данные для OddMarket (двухисходные маркеты, например тоталы)
export const mockOddMarkets: OddMarkets[] = [
  {
    market_conf: 'total-runs-firstInning',
    outcomes: [
      { outcomeName: 'Over', parametr: 0.5, price: 1.45 },
      { outcomeName: 'Under', parametr: 0.5, price: 2.65 },
    ],
  },
  {
    market_conf: 'total-goals-fullMatch',
    outcomes: [
      { outcomeName: 'Over', parametr: 2.5, price: 1.9 },
      { outcomeName: 'Under', parametr: 2.5, price: 1.85 },
    ],
  },
  {
    market_conf: 'total-corners-firstHalf',
    outcomes: [
      { outcomeName: 'Over', parametr: 4.5, price: 2.1 },
      { outcomeName: 'Under', parametr: 4.5, price: 1.7 },
    ],
  },
  // Маркет с несколькими линиями (парами исходов) сразу
  {
    market_conf: 'total-goals-fullMatch',
    outcomes: [
      { outcomeName: 'Over', parametr: 1.5, price: 1.35 },
      { outcomeName: 'Under', parametr: 1.5, price: 3.1 },
      { outcomeName: 'Over', parametr: 2.5, price: 1.9 },
      { outcomeName: 'Under', parametr: 2.5, price: 1.85 },
      { outcomeName: 'Over', parametr: 3.5, price: 2.75 },
      { outcomeName: 'Under', parametr: 3.5, price: 1.42 },
    ],
  },
];



export const mockEvents: Event[] = [
  {
    fixture_id: 'f-2001',
    tournament_id: '101',
    tournament_name: 'Indian Premier League',
    participant1_id: 'p-1',
    participant1_name: 'Mumbai Indians',
    participant2_id: 'p-2',
    participant2_name: 'Chennai Super Kings',
    start_time: new Date('2026-07-22T14:30:00'),
    has_odds: true,
  },
  {
    fixture_id: 'f-2002',
    tournament_id: '101',
    tournament_name: 'Indian Premier League',
    participant1_id: 'p-3',
    participant1_name: 'Royal Challengers Bangalore',
    participant2_id: 'p-4',
    participant2_name: 'Kolkata Knight Riders',
    start_time: new Date('2026-07-23T09:00:00'),
    has_odds: false,
  },
  {
    fixture_id: 'f-2003',
    tournament_id: '102',
    tournament_name: 'The Hundred',
    participant1_id: 'p-5',
    participant1_name: 'London Spirit',
    participant2_id: 'p-6',
    participant2_name: 'Oval Invincibles',
    start_time: new Date('2026-07-24T18:00:00'),
    has_odds: true,
  },
];



