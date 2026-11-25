import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { IconStar, IconSquarePlus } from '@tabler/icons-react';
// TODO: поправь путь на свой файл с моделями
import PlayerOddsdata from "../../../common/odds/PlayerOdds";
import {PlayerOdd} from "../../../common/odds/PlayerOdds";
import './player-market-view.css';

/* ---------- путь по клику на игрока и команды ---------- */

// TODO: поменяй /odds на свой путь.
// Читается так: useParams<{ fixture_id }>() и searchParams.get('table_name')
const defaultOddsPath = (fixtureId: string, tableName?: string | null) =>
    `/odds/event-odds/${encodeURIComponent(fixtureId)}` +
    (tableName ? `?table_name=${encodeURIComponent(tableName)}` : '');

/* ---------- пропсы ---------- */

type PlayerRef = { game: PlayerOddsdata; player: PlayerOdd };

type Props = {
    games: PlayerOddsdata[];
    getOddsPath?: (fixtureId: string, tableName?: string | null) => string;
    /** Иконки под датой появляются, только если передан колбэк */
    onFavorite?: (ref: PlayerRef) => void;
    onAdd?: (ref: PlayerRef) => void;
    /** Шапка последней колонки: текст по умолчанию или своя картинка */
    polymarketHeader?: React.ReactNode;
    emptyText?: string;
};

export default function PlayerMarketView({
    games,
    getOddsPath = defaultOddsPath,
    onFavorite,
    onAdd,
    polymarketHeader = 'Polymarket',
    emptyText = 'No player odds',
}: Props) {
    // матчи по времени, внутри — игроки по имени; пустые матчи не показываем
    const groups = useMemo(
        () => [...games]
            .sort((a, b) => (Date.parse(startOf(a)) || 0) - (Date.parse(startOf(b)) || 0))
            .map((game) => ({
                game,
                players: [...(game.player_odds ?? [])].sort((a, b) => a.player_name.localeCompare(b.player_name)),
            }))
            .filter((g) => g.players.length > 0),
        [games],
    );

    if (!groups.length) return <div className="pmv__empty">{emptyText}</div>;

    return (
        <div className="pmv">
            <div className="pmv__scroll">
                <table className="pmv__table">
                    <thead>
                        <tr>
                            <th className="pmv__th pmv__th--date" scope="col"><span className="pmv__sr">Start</span></th>
                            <th className="pmv__th pmv__th--player" scope="col">Player</th>
                            <th className="pmv__th pmv__th--best" scope="col">Best odds</th>
                            <th className="pmv__th pmv__th--avg" scope="col">Avg odds</th>
                            <th className="pmv__th pmv__th--poly" scope="col">{polymarketHeader}</th>
                        </tr>
                    </thead>
                    {/* один tbody на событие: строка-заголовок + игроки */}
                    {groups.map(({ game, players }) => {
                        const path = getOddsPath(game.fixture_id, game.table_name);
                        return (
                            <tbody key={game.fixture_id} className="pmv__group">
                                <EventHeader game={game} path={path} count={players.length}/>
                                {players.map((player, i) => (
                                    <PlayerRow
                                        key={`${player.player_name}:${i}`}
                                        refData={{ game, player }}
                                        path={path}
                                        onFavorite={onFavorite}
                                        onAdd={onAdd}
                                    />
                                ))}
                            </tbody>
                        );
                    })}
                </table>
            </div>
        </div>
    );
}

/* ---------- заголовок события ---------- */

function EventHeader({ game, path, count }: { game: PlayerOddsdata; path: string; count: number }) {
    const [away, home] = teamsOf(game);
    const title = away && home ? `${away} @ ${home}` : game.event_name;
    const start = formatStart(startOf(game));
    return (
        <tr className="pmv__event">
            <th className="pmv__event-cell" colSpan={5} scope="rowgroup">
                <span className="pmv__event-inner">
                    {start && <span className="pmv__date">{start}</span>}
                    <Link className="pmv__event-name" to={path} title={title}>{title}</Link>
                    {game.tournament_name && <span className="pmv__event-meta">{game.tournament_name}</span>}
                    <span className="pmv__event-count">{count} {count === 1 ? 'player' : 'players'}</span>
                </span>
            </th>
        </tr>
    );
}

/* ---------- строка игрока ---------- */

type RowProps = {
    refData: PlayerRef;
    path: string;
    onFavorite?: (ref: PlayerRef) => void;
    onAdd?: (ref: PlayerRef) => void;
};

function PlayerRow({ refData, path, onFavorite, onAdd }: RowProps) {
    const { game, player: p } = refData;
    const start = formatStart(startOf(game));
    const [away, home] = teamsOf(game);

    return (
        <tr className="pmv__tr">
            <td className="pmv__td pmv__td--date">
                {start && <span className="pmv__date">{start}</span>}
                {(onFavorite || onAdd) && (
                    <span className="pmv__actions">
                        {onFavorite && (
                            <button type="button" className="pmv__icon-btn" title="Add to favorites"
                                    aria-label="Add to favorites" onClick={() => onFavorite(refData)}>
                                <IconStar size={18} stroke={1.5}/>
                            </button>
                        )}
                        {onAdd && (
                            <button type="button" className="pmv__icon-btn" title="Add"
                                    aria-label="Add" onClick={() => onAdd(refData)}>
                                <IconSquarePlus size={18} stroke={1.5}/>
                            </button>
                        )}
                    </span>
                )}
            </td>

            <td className="pmv__td pmv__td--player">
                <Link className="pmv__player" to={path} title={p.player_name}>{p.player_name}</Link>
                <span className="pmv__matchup">
                    {away && home ? (
                        <>
                            <Link className="pmv__team" to={path} title={away}>{abbreviate(away)}</Link>
                            <span className="pmv__at"> @ </span>
                            <Link className="pmv__team" to={path} title={home}>{abbreviate(home)}</Link>
                        </>
                    ) : (
                        // команды не разобрать — показываем событие как есть
                        <Link className="pmv__team" to={path} title={game.event_name}>{game.event_name}</Link>
                    )}
                </span>
            </td>

            <td className="pmv__td pmv__td--best">
                <span className="pmv__best">
                    <span className="pmv__price">{p.max_price.toFixed(2)}</span>
                    {p.max_price_book && (p.max_price_book_link
                        ? <a className="pmv__book pmv__book--link" href={p.max_price_book_link} target="_blank"
                             rel="noopener noreferrer" title={`Bet at ${p.max_price_book}`}>{p.max_price_book}</a>
                        : <span className="pmv__book" title={p.max_price_book}>{p.max_price_book}</span>)}
                </span>
            </td>

            <td className="pmv__td pmv__td--avg">
                <span className="pmv__price pmv__price--strong">{p.avg_price.toFixed(2)}</span>
            </td>

            <td className="pmv__td pmv__td--poly">
                {p.polymarket_price == null
                    ? <span className="pmv__dash">–</span>
                    : <span className="pmv__price pmv__price--strong">{p.polymarket_price.toFixed(2)}</span>}
            </td>
        </tr>
    );
}

/* ---------- данные ---------- */

/** Время начала: в модели поле start_tme, но поддерживаем и start_time */
function startOf(game: PlayerOddsdata): string {
    const g = game as PlayerOddsdata & { start_time?: string | null };
    return g.start_time || g.start_time || '';
}

/** [гости, хозяева]. Если поля пустые — пробуем разобрать event_name («A vs B», «A @ B», «A - B») */
function teamsOf(game: PlayerOddsdata): [string, string] {
    const away = (game.away_team ?? '').trim();
    const home = (game.home_team ?? '').trim();
    if (away && home) return [away, home];

    const name = (game.event_name ?? '').trim();
    const at = name.split(/\s+@\s+/);
    if (at.length === 2) return [at[0].trim(), at[1].trim()];
    const vs = name.split(/\s+(?:vs\.?|v\.?|-|–)\s+/i);
    if (vs.length === 2) return [vs[1].trim(), vs[0].trim()]; // «Хозяева vs Гости»
    return ['', ''];
}

/* ---------- форматирование ---------- */

/** «Hobart Hurricanes Women» / «Hobart Hurricanes (W)» → «HH-W», «Perth Scorchers» → «PS», «India» → «IND» */
function abbreviate(name: string) {
    // скобки: «(W)», «(Women)» — признак женской команды, остальное в скобках отбрасываем
    const women = /\(\s*w(omen)?\s*(\)|$)|\bwomen\b/i.test(name);
    const clean = name
        .replace(/\([^)]*\)?/g, ' ')    // всё в скобках, включая незакрытые
        .replace(/\bwomen\b/ig, ' ')
        .replace(/[^\p{L}\p{N}\s'-]/gu, ' ');
    const words = clean.trim().split(/\s+/).filter(Boolean);
    if (!words.length) return name;
    const base = words.length === 1
        ? words[0].slice(0, 3).toUpperCase()
        : words.map((w) => w[0]).join('').toUpperCase();
    return women ? `${base}-W` : base;
}

/* «11/27 • 12:10PM» в часовом поясе пользователя */
function formatStart(iso: string) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const date = `${d.getMonth() + 1}/${d.getDate()}`;
    const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(' ', '');
    return `${date} • ${time}`;
}
