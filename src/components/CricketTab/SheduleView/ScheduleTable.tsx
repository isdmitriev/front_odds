import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {CricketGame} from "../../../common/SheduleResponse";
import ScheduleDatePicker, { toYmd } from './ScheduleDatePicker';
import './schedule-table.css';

type Props = {
    games: CricketGame[];
    title?: string;
    /** Сколько строк показывать за раз; остальные дорисовываются при прокрутке */
    pageSize?: number;
    /** Если передан — строка становится ссылкой (например, на детали матча) */
    getGamePath?: (gameId: string) => string;
    /** Необязательно: вызывается, когда показаны все строки — если хочешь догружать с бэка */
    onEndReached?: () => void;
    loading?: boolean;
};

export default function ScheduleTable({
    games,
    title = 'Cricket Schedule',
    pageSize = 30,
    getGamePath,
    onEndReached,
    loading = false,
}: Props) {
    // фильтр лиги хранится в URL: /cricket/schedule?league=123
    const [searchParams, setSearchParams] = useSearchParams();
    const leagueKey = searchParams.get('league') ?? '';
    // фильтр даты: /cricket/schedule?date=2026-11-07 (локальная дата пользователя)
    const dateKey = searchParams.get('date') ?? '';

    // список лиг собирается из самих матчей
    const leagues = useMemo(() => {
        const map = new Map<string, string>();
        games.forEach((g) => map.set(leagueKeyOf(g), g.league_Name));
        return Array.from(map)
            .map(([key, name]) => ({ key, name }))
            .sort((a, b) => a.name.localeCompare(b.name));
    }, [games]);

    // матчи выбранной лиги — из них собираются доступные даты
    const byLeague = useMemo(
        () => games.filter((g) => !leagueKey || leagueKeyOf(g) === leagueKey),
        [games, leagueKey]
    );

    // количество матчей по дням — для подсветки в календаре
    const dateCounts = useMemo(() => {
        const counts = new Map<string, number>();
        byLeague.forEach((g) => {
            const key = formatYmd(g.start_time);
            if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
        });
        return counts;
    }, [byLeague]);

    // фильтр + сортировка по времени
    const filtered = useMemo(
        () => byLeague
            .filter((g) => !dateKey || formatYmd(g.start_time) === dateKey)
            .sort((a, b) => Date.parse(a.start_time) - Date.parse(b.start_time)),
        [byLeague, dateKey]
    );

    // постепенная отрисовка: сначала pageSize строк, дальше по мере прокрутки
    const [visibleCount, setVisibleCount] = useState(pageSize);
    useEffect(() => setVisibleCount(pageSize), [leagueKey, dateKey, pageSize]);

    const visible = filtered.slice(0, visibleCount);
    const allShown = visibleCount >= filtered.length;

    const sentinelRef = useRef<HTMLDivElement | null>(null);
    useEffect(() => {
        const el = sentinelRef.current;
        if (!el || loading) return;
        if (allShown && !onEndReached) return;

        const observer = new IntersectionObserver((entries) => {
            if (!entries[0].isIntersecting) return;
            if (!allShown) setVisibleCount((n) => n + pageSize);
            else onEndReached?.();
        }, { rootMargin: '300px' });

        observer.observe(el);
        return () => observer.disconnect();
    }, [allShown, loading, pageSize, onEndReached]);

    const setParam = (name: 'league' | 'date', value: string) => {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            if (value) next.set(name, value);
            else next.delete(name);
            return next;
        }, { replace: true });
    };

    return (
        <div className='schedule'>
            <div className='schedule__top'>
                <h2 className='schedule__title'>{title}</h2>
                <div className='schedule__filters'>
                    <label className='schedule__filter'>
                        <span className='schedule__filter-label'>League</span>
                        <select
                            className='schedule__select'
                            value={leagueKey}
                            onChange={(e) => setParam('league', e.target.value)}
                        >
                            <option value=''>All leagues</option>
                            {leagues.map((l) => (
                                <option key={l.key} value={l.key}>{l.name}</option>
                            ))}
                        </select>
                    </label>

                    <div className='schedule__filter'>
                        <span className='schedule__filter-label'>Date</span>
                        <ScheduleDatePicker
                            value={dateKey}
                            counts={dateCounts}
                            onChange={(v) => setParam('date', v)}
                        />
                    </div>
                </div>
            </div>

            <div className='schedule__table' role='table' aria-label={title}>
                <div className='schedule__row schedule__row--head' role='row'>
                    <div role='columnheader'>Matchup</div>
                    <div role='columnheader'>Start time</div>
                    <div role='columnheader'>League</div>
                    <div role='columnheader'>Format</div>
                    <div role='columnheader'>Venue</div>
                    <div role='columnheader'>Location</div>
                </div>

                {visible.map((g) => (
                    <ScheduleRow key={g.game_id} game={g} to={getGamePath?.(g.game_id)}/>
                ))}

                {!loading && filtered.length === 0 && (
                    <div className='schedule__status'>No games scheduled</div>
                )}
                {loading && <div className='schedule__status'>Loading…</div>}
            </div>

            <div ref={sentinelRef} className='schedule__sentinel' aria-hidden='true'/>
        </div>
    );
}

/* league_id может отсутствовать — тогда фильтруем по имени */
const leagueKeyOf = (g: CricketGame) => g.league_id || g.league_Name;

/* ---------- Строка ---------- */

function ScheduleRow({ game, to }: { game: CricketGame; to?: string }) {
    const cells = (
        <>
            <div className='schedule__cell schedule__matchup' role='cell'>
                <TeamName name={game.home_team} logo={game.home_logo}/>
                <span className='schedule__vs'>vs</span>
                <TeamName name={game.away_team} logo={game.away_logo}/>
            </div>
            <div className='schedule__cell' role='cell' data-label='Start time'>
                <span className='schedule__start'>{formatStart(game.start_time)}</span>
                <span className='schedule__start-ymd'>{formatYmd(game.start_time)}</span>
            </div>
            <div className='schedule__cell schedule__muted' role='cell' data-label='League'>{game.league_Name}</div>
            <div className='schedule__cell' role='cell' data-label='Format'>
                {game.game_format && <span className='schedule__format'>{game.game_format}</span>}
            </div>
            <div className='schedule__cell' role='cell' data-label='Venue'>
                {game.venue && <VenueName name={game.venue} logo={game.venue_logo}/>}
            </div>
            <div className='schedule__cell schedule__muted' role='cell' data-label='Location'>{game.country ?? ''}</div>
        </>
    );

    return to
        ? <Link className='schedule__row schedule__row--link' role='row' to={to}>{cells}</Link>
        : <div className='schedule__row' role='row'>{cells}</div>;
}

function TeamName({ name, logo }: { name: string; logo?: string }) {
    const [failed, setFailed] = useState(false);
    return (
        <span className='schedule__team'>
            {logo && !failed
                ? <img className='schedule__logo' src={logo} alt='' loading='lazy' onError={() => setFailed(true)}/>
                : <span className='schedule__logo schedule__logo--fallback'>{name.charAt(0)}</span>}
            <span className='schedule__team-name'>{name}</span>
        </span>
    );
}

function VenueName({ name, logo }: { name: string; logo?: string }) {
    const [failed, setFailed] = useState(false);
    return (
        <span className='schedule__venue' title={name}>
            {logo && !failed && (
                <img className='schedule__venue-logo' src={logo} alt='' loading='lazy' onError={() => setFailed(true)}/>
            )}
            <span className='schedule__venue-name'>{name}</span>
        </span>
    );
}

/* «Sat, Nov 7 at 6:40 AM» в часовом поясе пользователя */
function formatStart(iso: string) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const date = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    return `${date} at ${time}`;
}

/* «2026-11-07» в часовом поясе пользователя */
function formatYmd(iso: string) {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? '' : toYmd(d);
}
