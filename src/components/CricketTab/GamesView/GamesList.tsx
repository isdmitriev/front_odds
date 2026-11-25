import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {Game} from "../../../common/CricketGame";
import './games-list.css';

type Props = {
    games: Game[];
    emptyText?: string;
    /** Путь на детали odds по клику на команду. Поменяй под свой роут. */
    getOddsPath?: (fixtureId: string, tableName?: string | null) => string;
};

const defaultOddsPath = (fixtureId: string, tableName?: string | null) =>
    `/odds/event-odds/${fixtureId}` +
    (tableName ? `?table_name=${encodeURIComponent(tableName)}` : '');

export default function GamesList({
    games,
    emptyText = 'No upcoming games',
    getOddsPath = defaultOddsPath,
}: Props) {
    const sorted = useMemo(
        () => [...games].sort((a, b) => Date.parse(a.start_time) - Date.parse(b.start_time)),
        [games]
    );

    if (!sorted.length) {
        return <div className='games-list__empty'>{emptyText}</div>;
    }

    return (
        <div className='games-list'>
            {sorted.map((game) => (
                <GameCard key={game.fixture_id} game={game} oddsPath={getOddsPath(game.fixture_id, game.table_name)}/>
            ))}
        </div>
    );
}

/* ---------- Карточка матча ---------- */

function GameCard({ game, oddsPath }: { game: Game; oddsPath: string }) {
    const { label, isToday } = formatStart(game.start_time);
    const hasTotals = game.points != null;

    return (
        <div className='game-card'>
            {/* Шапка */}
            <div className='game-card__head game-card__team-col'>
                <span className={isToday ? 'game-card__time game-card__time--today' : 'game-card__time'}>
                    {isToday && <span className='game-card__dot'/>}
                    {label}
                </span>
            </div>
            <div className='game-card__head game-card__col-title'>Moneyline</div>
            <div className='game-card__head game-card__col-title'>Spread</div>
            <div className='game-card__head game-card__col-title'>Over/Under</div>

            {/* Хозяева */}
            <TeamCell name={game.home_team} logo={game.home_logo} to={oddsPath}/>
            <OddsCell price={game.home_max_price} book={game.home_max_book} link={game.home_max_link}/>
            <EmptyCell/>
            {hasTotals ? <OddsCell price={game.over_max} line={`O ${game.points}`}/> : <EmptyCell/>}

            {/* Гости */}
            <TeamCell name={game.away_team} logo={game.away_logo} to={oddsPath}/>
            <OddsCell price={game.away_max_price} book={game.away_max_book} link={game.away_max_link}/>
            <EmptyCell/>
            {hasTotals ? <OddsCell price={game.under_max} line={`U ${game.points}`}/> : <EmptyCell/>}
        </div>
    );
}

/* ---------- Ячейки ---------- */

function TeamCell({ name, logo, to }: { name: string; logo?: string | null; to: string }) {
    return (
        <Link className='game-card__team game-card__team-col' to={to}>
            {logo
                ? <img className='game-card__logo' src={logo} alt='' loading='lazy'/>
                : <span className='game-card__logo game-card__logo--fallback'>{name.charAt(0)}</span>}
            <span className='game-card__team-name' title={name}>{name}</span>
        </Link>
    );
}

type OddsCellProps = {
    price?: number | null;
    book?: string;
    link?: string | null;
    line?: string; // "O 10.5" / "+1.5"
};

function OddsCell({ price, book, link, line }: OddsCellProps) {
    if (price == null) return <EmptyCell/>;

    const content = (
        <>
            {line && <span className='odds__line'>{line}</span>}
            <span className='odds__price'>{price.toFixed(2)}</span>
            {book && <span className='odds__book'>{book}</span>}
        </>
    );

    return (
        <div className='game-card__cell'>
            {link
                ? <a className='odds odds--link' href={link} target='_blank' rel='noopener noreferrer'>{content}</a>
                : <div className='odds'>{content}</div>}
        </div>
    );
}

function EmptyCell() {
    return <div className='game-card__cell game-card__cell--empty'>–</div>;
}

/* ---------- Время ---------- */

const DAY_MS = 24 * 60 * 60 * 1000;

function formatStart(iso: string) {
    const date = new Date(iso);
    const now = new Date();

    const time = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(' ', '');

    const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const diffDays = Math.round((startOfDay(date) - startOfDay(now)) / DAY_MS);

    if (diffDays === 0) return { label: time, isToday: true };

    const day = diffDays > 0 && diffDays < 7
        ? date.toLocaleDateString('en-US', { weekday: 'long' })
        : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    return { label: `${day.toUpperCase()} • ${time}`, isToday: false };
}
