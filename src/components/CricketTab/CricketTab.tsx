import { NavLink, Routes, Route, Navigate } from 'react-router-dom';
import './cricket-tabs.css';
import CricketGamesView from "./GamesView/CricketGamesView";
import TournamentGamesView from "./TournamentGamesView/TournamentGamesView";
import CricketTeamsView from "./CricketTeamsView/CricketTeamsView";
import SheduleView from "./SheduleView/Sheduleview";
import GamesViewPanel from "./GamesView/GamesViewPanel";
// Заглушки — потом заменишь на свои компоненты
const CricketOverview = () => <div>Overview</div>;
const CricketGames = () => <div>Games</div>;
const CricketFutures = () => <div>Futures</div>;
const CricketTeams = () => <div>Teams</div>;
const CricketSchedule = () => <div>Schedule</div>;
const CricketInjuries = () => <div>Injuries</div>;

const linkClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? 'cricket-tabs__link cricket-tabs__link--active' : 'cricket-tabs__link';

export default function CricketTab() {
    return (
        <div className='cricket'>
            <h1 className='cricket__title'>
                Cricket Betting News &amp; Analysis, Picks, &amp; Predictions
            </h1>

            <div className='cricket-tabs'>
                {/* end — чтобы Overview не был активен на /cricket/games и т.д. */}
                <NavLink className={linkClass} to={'/cricket'} end>Overview</NavLink>
                <NavLink className={linkClass} to={'/cricket/games'}>Games</NavLink>
                <NavLink className={linkClass} to={'/cricket/futures'}>Futures</NavLink>
                <NavLink className={linkClass} to={'/cricket/teams-view'}>Teams</NavLink>
                <NavLink className={linkClass} to={'/cricket/schedule'}>Schedule</NavLink>
                <NavLink className={linkClass} to={'/cricket/injuries'}>Injuries</NavLink>
            </div>

            <div className='cricket__content'>
                <Routes>
                    <Route index element={<TournamentGamesView/>}/>
                    <Route path="games" element={<GamesViewPanel/>}/>
                    <Route path="futures" element={<CricketFutures/>}/>
                    <Route path="teams-view" element={<CricketTeamsView/>}/>
                    <Route path="schedule" element={<SheduleView/>}/>
                    <Route path="injuries" element={<CricketInjuries/>}/>
                    {/* неизвестный подпуть → на Overview */}
                    <Route path="*" element={<Navigate to="/cricket" replace/>}/>
                </Routes>
            </div>
        </div>
    );
}
