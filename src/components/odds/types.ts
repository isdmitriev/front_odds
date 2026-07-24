/**
 * Типы соответствуют вашей Pydantic-модели 1:1 (models.py) — поля не переименованы
 * и не добавлены. uuid.UUID и datetime сериализуются в JSON как строки.
 */

export interface OutcomeSelection {
  id: string; // uuid.UUID
  outcome_id: string;
  outcome_name: string;
  price: number;
  parametr: number;
}

export interface Market {
  market_conf: string; // напр. "1xbet-total-first-inning-outcome-id"
  bet_provider: string;
  market_length: number;
  outcomes: OutcomeSelection[];
  is_player_market: boolean;
  market_name?: string | null;
}

export interface EventOddFront {
  id: string; // uuid.UUID
  fixture_id: string;
  tournament_id: number;
  tournament_name: string;
  event_name: string;
  start_time: string; // ISO datetime
  markets: Market[];
}

export interface Odds{
  odds_list: EventOddFront[];

}
export interface OddsListResponse {
  odds:Odds;
}
