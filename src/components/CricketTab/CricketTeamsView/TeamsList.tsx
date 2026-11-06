import { useState } from 'react';
import { Link } from 'react-router-dom';
import  {CricketTeam} from "../../../common/CricketTeamResponse";
import './teams-list.css';

type Props = {
    teams: CricketTeam[];
    /** Путь на детали команды. Поменяй под свой роут. */
    getTeamPath?: (teamId: string) => string;
    emptyText?: string;
};

const defaultTeamPath = (teamId: string) => `/players/team-players/${teamId}`;

export default function TeamsList({
    teams,
    getTeamPath = defaultTeamPath,
    emptyText = 'No teams',
}: Props) {
    if (!teams.length) {
        return <div className='teams-list__empty'>{emptyText}</div>;
    }

    return (
        <div className='teams-list'>
            {teams.map((team) => (
                <Link key={team.team_id} className='teams-list__item' to={getTeamPath(team.team_id)}>
                    <TeamLogo logo={team.logo}/>
                    <span className='teams-list__name' title={team.team_name}>{team.team_name}</span>
                </Link>
            ))}
        </div>
    );
}

/* Логотип; если его нет или он не загрузился — заглушка-щит */
function TeamLogo({ logo }: { logo?: string }) {
    const [failed, setFailed] = useState(false);

    if (!logo || failed) {
        return (
            <span className='teams-list__logo teams-list__logo--fallback' aria-hidden='true'>
                <svg width='16' height='18' viewBox='0 0 16 18' fill='currentColor'>
                    <path d='M8 0 0 3v6c0 4.6 3.4 8.1 8 9 4.6-.9 8-4.4 8-9V3L8 0Z'/>
                </svg>
            </span>
        );
    }

    return (
        <img
            className='teams-list__logo'
            src={logo}
            alt=''
            loading='lazy'
            onError={() => setFailed(true)}
        />
    );
}
