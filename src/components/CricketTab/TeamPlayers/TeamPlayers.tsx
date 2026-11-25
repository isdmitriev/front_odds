import { useMemo, useState } from 'react';
// поправь путь на свой файл с моделями
import {CricketTeam} from "../../../common/CricketTeamResponse";
import './team-players.css';

type Props = {
    team: CricketTeam;
};

export default function TeamPlayers({ team }: Props) {
    const players = useMemo(
        () => [...(team.players ?? [])].sort((a, b) => a.player_name.localeCompare(b.player_name)),
        [team.players]
    );
    const count = team.players_amount ?? players.length;

    return (
        <div className='team-players'>
            {/* Шапка команды */}
            <div className='team-players__header'>
                <Avatar logo={team.logo} name={team.team_name} className='team-players__team-logo'/>
                <div className='team-players__team-info'>
                    <h2 className='team-players__team-name'>
                        {team.team_name}
                        {team.abbreviation && <span className='team-players__abbr'>{team.abbreviation}</span>}
                    </h2>
                    <div className='team-players__meta'>
                        {team.country && <span>{team.country}</span>}
                        {team.country && <span className='team-players__dot'>•</span>}
                        <span>{count} {count === 1 ? 'player' : 'players'}</span>
                    </div>
                </div>
            </div>

            {/* Таблица игроков */}
            <div className='team-players__table' role='table' aria-label={`${team.team_name} players`}>
                <div className='team-players__row team-players__row--head' role='row'>
                    <div role='columnheader'>Player</div>
                    <div role='columnheader'>Position</div>
                    <div role='columnheader'>Age</div>
                    <div role='columnheader'>Gender</div>
                </div>

                {players.map((p) => (
                    <div key={p.id} className='team-players__row' role='row'>
                        <div className='team-players__cell team-players__player' role='cell'>
                            <Avatar logo={p.logo} name={p.player_name} className='team-players__logo'/>
                            <span className='team-players__name' title={p.player_name}>{p.player_name}</span>
                        </div>
                        <div className='team-players__cell team-players__muted team-players__position' role='cell' data-label='Position' title={p.position}>
                            {formatPosition(p.position)}
                        </div>
                        <div className='team-players__cell' role='cell' data-label='Age'>
                            {p.age != null ? p.age : '–'}
                        </div>
                        <div className='team-players__cell team-players__muted' role='cell' data-label='Gender'>
                            {formatGender(p.gender)}
                        </div>
                    </div>
                ))}

                {players.length === 0 && (
                    <div className='team-players__empty'>No players</div>
                )}
            </div>
        </div>
    );
}

/* Логотип/фото; если нет или не загрузилось — кружок с первой буквой */
function Avatar({ logo, name, className }: { logo?: string; name: string; className: string }) {
    const [failed, setFailed] = useState(false);

    if (logo && !failed) {
        return <img className={className} src={logo} alt='' loading='lazy' onError={() => setFailed(true)}/>;
    }
    return (
        <span className={`${className} team-players__fallback`} aria-hidden='true'>
            {name.charAt(0).toUpperCase()}
        </span>
    );
}

/* "batsman" / "BOWLER" / "wicket_keeper" → "Batsman" / "Bowler" / "Wicket Keeper" */
function formatPosition(pos?: string) {
    if (!pos || !pos.trim()) return '–';
    return pos
        .trim()
        .replace(/[_-]+/g, ' ')
        .toLowerCase()
        .replace(/\b\w/g, (c) => c.toUpperCase());
}

/* "male" / "M" / "MALE" → "Male" */
function formatGender(g?: string) {
    if (!g) return '–';
    const v = g.trim().toLowerCase();
    if (v === 'm' || v === 'male') return 'Male';
    if (v === 'f' || v === 'female') return 'Female';
    return v.charAt(0).toUpperCase() + v.slice(1);
}
