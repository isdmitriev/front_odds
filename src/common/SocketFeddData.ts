import ArbitrageResponse from './ArbitrageResponse';
import LiveFixtures from "./LiveFixturesResponse";
import BetEventOdds from "./BetEventOdds";
export default interface SocketFeedData {
    feed_type: string;
    live_arbitrages: ArbitrageResponse;
    live_fixtures:LiveFixtures;
    live_odds:BetEventOdds[]|null;



}