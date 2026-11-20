import React from 'react';

import {BrowserRouter, Routes, Route} from 'react-router-dom';
import './app.css';
import ErrorView from "./components/errorPage/ErrorView";
// import NavBar from "./components/NavBar/NavBar";
import LiveTab from "./components/livePanel/LiveTab";
import NavBar from "./components/MainMenu/NavBar";
import {BetForm} from "./components/betTracker/BetForm";
import TeamGamesView from "./components/sportsBook/teams/teamGames/TeamGamesView";
import ValueBetsView from "./components/ValueBetsScreen/ValueBetsView";
import {RadixTabs} from "./components/sportsBook/sportsBookTab";
import EventOddsPanel from "./components/eventOddsView/EventOddsPanel";
import CalculatorsTab from "./components/calculators/CalculatorsTab";
import FixtureMarketsView from "./components/sportsBook/odds/fixtureMarkets/FixtureMarketsView";
import BestTeamOddsView from "./components/sportsBook/BestTeamOdds/BestTeamOddsView";
import RegisterForm from "./components/auth/RegisterForm";
import Login from "./components/auth/login/Login";
import BetTrackerTab from "./components/betTracker/BetTrackerTab";
import Landing from "./components/landing/Landing";
import BestOddLiveView from "./components/livePanel/bestOddsLive/BestOddLiveView";
import SportsBookScreenView from "./components/SportsBookScreen/SportsBookScreenView";
import LiveOddsPanel from "./components/livePanel/liveOdds/LiveOddsPanel";
import ValueBetLinesView from "./components/ValueBetsScreen/ValueBetLinesScreen/ValubetLinesView";
import CricketTournaments from "./components/sharpApi/TournamentsView/CricketTournaments";
import CricketEvents from "./components/sharpApi/EventsView/CricketEvents";
import CricketTeamsView from "./components/sportmonks/CricketTeamsView";
import CricketTeamPlayersView from "./components/sportmonks/CricketTeamPlayersView";
import CricketTab from "./components/CricketTab/CricketTab";
import TeamPlayersView from "./components/CricketTab/TeamPlayers/TeamPlayersView";
import BestOddsView from "./components/sportsBook/bestOdds/bestOddsView";
import ArbitragesViewPanel from "./components/ArbitragesScreen/ArbitragesViewPanel";
import ArbitrageBetViewPanel from "./components/ArbitragesScreen/ArbitragebetVievPanel/ArbitrageBetViewPanel";
import ArbitrageBetCalculator from "./components/calculators/ArbitrageBet/ArbitrageBetCalculator";
import LowHoldsView from "./components/LowholdsScreen/LowHoldsView";
import LowHoldBetView from "./components/LowholdsScreen/LowHoldBetViewPanel/LowHoldBetView";

function App() {

    return (
        <BrowserRouter>
            <div className="app-container">
                <NavBar/>

                <main className="app-content">
                    <Routes>
                        <Route path="/" element={<CricketTab/>}/>
                        <Route path="cricket/*" element={<CricketTab/>}/>
                        <Route path="/landing" element={<Landing/>}/>
                        <Route path="/lowhold" element={<LowHoldsView/>}/>
                        <Route path={"/low-hold-lines/:fixture_id/:selection_config"} element={<LowHoldBetView/>}/>
                        <Route path="/error" element={<ErrorView/>}/>
                        <Route path="/register" element={<RegisterForm/>}/>
                        <Route path="/best-odds-view" element={<BestOddsView/>}/>
                        <Route path="/value-bet-lines/:fixture_id/:selection_config" element={<ValueBetLinesView/>}/>
                        <Route path="/login" element={<Login/>}/>
                        <Route path="/live-tab/*" element={<LiveTab/>}/>
                        <Route path="/live-best" element={<BestOddLiveView/>}/>
                        <Route path="/players/team-players/:team_id" element={<TeamPlayersView/>}/>


                        {/*<Route path="/tournament/events/:tournament_id" element={<Events/>}/>*/}
                        <Route path="/tournament/events/:tournament_name" element={<CricketEvents/>}/>
                        <Route path="/odds/event-odds/:fixture_id" element={<EventOddsPanel/>}/>
                        <Route path="/odds/live-event-odds/:fixture_id" element={<LiveOddsPanel/>}/>
                        <Route path="/cricket/teams" element={<CricketTeamsView/>}/>
                        <Route path="/cricket/teams/:team_id/players" element={<CricketTeamPlayersView/>}/>

                        <Route
                            path="/positive-ev"
                            element={<ValueBetsView/>}


                        />
                        <Route
                            path="/arbitrage"
                            element={<ArbitragesViewPanel/>}


                        />
                        <Route
                            path="/arbitrage/bet-view/:selection_config"
                            element={<ArbitrageBetViewPanel/>}


                        />
                        <Route
                            path="/calculators/arbitrage-bet/:arbitrage_id"
                            element={<ArbitrageBetCalculator/>}


                        />
                        <Route
                            path="/bet-tracker/*"
                            element={
                                <BetTrackerTab/>
                            }
                        />
                        <Route
                            path="/sportsbooks"
                            element={<SportsBookScreenView/>

                            }
                        />

                        <Route
                            path="/calculators/*"
                            element={
                                <CalculatorsTab/>
                            }
                        />
                        <Route
                            path="/markets/:fixture_id"
                            element={
                                <FixtureMarketsView/>
                            }
                        />
                        <Route
                            path="/betform/:fixture_id/:outcome_id/:bookmaker/:price/:ev?"
                            element={
                                <BetForm/>
                            }
                        />

                        <Route
                            path="/bestTeamOdds/:teamId"
                            element={
                                <BestTeamOddsView/>
                            }
                        />
                        <Route
                            path="/teams/games/:teamId"
                            element={
                                <TeamGamesView/>
                            }
                        />


                    </Routes>
                </main>
            </div>
        </BrowserRouter>
    );
}

export default App;
