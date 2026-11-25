import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { IconStar, IconMapPin, IconSquarePlus, IconChevronDown } from '@tabler/icons-react';
// TODO: поправь путь на свой файл с моделями
import type PlayerTotalOddsData from "../../../common/odds/PlayerTotalsOdds";
import type { PlayerTotalOddData } from "../../../common/odds/PlayerTotalsOdds";
import './player-totals-view.css';

/* ---------- путь по клику на игрока и команды ---------- */

// TODO: поменяй /odds на свой путь.
// Читается так: useParams<{ fixture_id }>() и searchParams.get('table_name')
const defaultOddsPath = (fixtureId: string, tableName?: string | null) =>
    `/odds/event-odds/${encodeURIComponent(fixtureId)}` +
    (tableName ? `?table_name=${encodeURIComponent(tableName)}` : '');

/* ---------- пропсы ---------- */

type PlayerRef = { game: PlayerTotalOddsData; player: string };

type Props = {
    games: PlayerTotalOddsData[];
    getOddsPath?: (fixtureId: string, tableName?: string | null) => string;
    /** Иконки под датой появляются, только если передан колбэк */
    onFavorite?: (ref: PlayerRef) => void;
    onLocation?: (ref: PlayerRef) => void;   // заглушка
    onAdd?: (ref: PlayerRef) => void;
    onExpand?: (ref: PlayerRef) => void;     // заглушка
    /** Шапка последней колонки: текст по умолчанию или своя картинка */
    polymarketHeader?: React.ReactNode;
    emptyText?: string;
};

/** Одна запись = один игрок в одном матче, со всеми его линиями */
type PlayerGroup = {
    key: string;
    game: PlayerTotalOddsData;
    player: string;
    lines: PlayerTotalOddData[];
};

export default function PlayerTotalsView({
    games,
    getOddsPath = defaultOddsPath,
    onFavorite,
    onLocation,
    onAdd,
    onExpand,
    polymarketHeader = 'Polymarket',
    emptyText = 'No player totals',
}: Props) {
    // матчи по времени → игроки по имени → линии по возрастанию
    const groups = useMemo<PlayerGroup[]>(() => {
        const out: PlayerGroup[] = [];
        const sortedGames = [...games].sort((a, b) => Date.parse(a.start_time) - Date.parse(b.start_time));
        for (const game of sortedGames) {
            const byPlayer = new Map<string, PlayerTotalOddData[]>();
            for (const t of game.totals ?? []) {
                const list = byPlayer.get(t.player) ?? [];
                list.push(t);
                byPlayer.set(t.player, list);
            }
            Array.from(byPlayer.keys())
                .sort((a, b) => a.localeCompare(b))
                .forEach((player) => out.push({
                    key: `${game.fixture_id}:${player}`,
                    game,
                    player,
                    lines: byPlayer.get(player)!.sort((a, b) => a.line - b.line),
                }));
        }
        return out;
    }, [games]);

    if (!groups.length) return <div className="ptv__empty">{emptyText}</div>;

    const handlers = { onFavorite, onLocation, onAdd, onExpand };

    return (
        <div className="ptv">
            <div className="ptv__scroll">
                <table className="ptv__table">
                    <thead>
                        <tr>
                            <th className="ptv__th ptv__th--date" scope="col"><span className="ptv__sr">Start</span></th>
                            <th className="ptv__th ptv__th--player" scope="col">Player</th>
                            <th className="ptv__th ptv__th--best" scope="col">Best odds</th>
                            <th className="ptv__th ptv__th--avg" scope="col">Avg odds</th>
                            <th className="ptv__th ptv__th--poly" scope="col">{polymarketHeader}</th>
                        </tr>
                    </thead>

                    {groups.map((g, i) => (
                        <GroupRows
                            key={g.key}
                            group={g}
                            odd={i % 2 === 1}
                            path={getOddsPath(g.game.fixture_id, g.game.table_name)}
                            handlers={handlers}
                        />
                    ))}
                </table>
            </div>
        </div>
    );
}

/* ---------- строки одного игрока ---------- */

type Handlers = Pick<Props, 'onFavorite' | 'onLocation' | 'onAdd' | 'onExpand'>;

function GroupRows({ group, odd, path, handlers }: { group: PlayerGroup; odd: boolean; path: string; handlers: Handlers }) {
    const { game, player, lines } = group;
    const ref: PlayerRef = { game, player };
    const { onFavorite, onLocation, onAdd, onExpand } = handlers;
    const hasActions = onFavorite || onLocation || onAdd || onExpand;

    const dateCell = (
        <td className="ptv__td ptv__td--date">
            <span className="ptv__date">{formatStart(game.start_time)}</span>
            {hasActions && (
                <span className="ptv__actions">
                    {onFavorite && <IconBtn label="Add to favorites" onClick={() => onFavorite(ref)}><IconStar size={18} stroke={1.5}/></IconBtn>}
                    {onLocation && <IconBtn label="Location" onClick={() => onLocation(ref)}><IconMapPin size={18} stroke={1.5}/></IconBtn>}
                    {onAdd && <IconBtn label="Add" onClick={() => onAdd(ref)}><IconSquarePlus size={18} stroke={1.5}/></IconBtn>}
                    {onExpand && (
                        <IconBtn label="More" round onClick={() => onExpand(ref)}>
                            <IconChevronDown size={14} stroke={2}/>
                        </IconBtn>
                    )}
                </span>
            )}
        </td>
    );

    const playerCell = (
        <td className="ptv__td ptv__td--player">
            <Link className="ptv__player" to={path} title={player}>{player}</Link>
            <span className="ptv__matchup">
                <Link className="ptv__team ptv__team--away" to={path} title={game.away_team}>{game.away_team}</Link>
                <span className="ptv__at"> @ </span>
                <Link className="ptv__team ptv__team--home" to={path} title={game.home_team}>{game.home_team}</Link>
            </span>
        </td>
    );

    const base = odd ? 'b' : 'a';
    const other = odd ? 'a' : 'b';

    return (
        <tbody className="ptv__group">
            {lines.map((t, li) => (
                <tr
                    key={`${t.line}:${li}`}
                    className={`ptv__tr ptv__tr--${li % 2 === 0 ? base : other}${li === 0 ? ' ptv__tr--first' : ''}`}
                >
                    {li === 0 ? dateCell : <td className="ptv__td ptv__td--blank"/>}
                    {li === 0 ? playerCell : <td className="ptv__td ptv__td--blank"/>}
                    <BestCell total={t}/>
                    <AvgCell total={t}/>
                    <PolyCell total={t}/>
                </tr>
            ))}
        </tbody>
    );
}

function IconBtn({ label, onClick, round, children }: { label: string; onClick: () => void; round?: boolean; children: React.ReactNode }) {
    return (
        <button type="button" className={round ? 'ptv__icon-btn ptv__icon-btn--round' : 'ptv__icon-btn'}
                title={label} aria-label={label} onClick={onClick}>
            {children}
        </button>
    );
}

/* ---------- ячейки ---------- */

/** Under показываем, только если он реально пришёл */
const hasUnder = (t: PlayerTotalOddData) => t.best_under_price > 0 && Boolean(t.best_under_book);

function BestCell({ total: t }: { total: PlayerTotalOddData }) {
    const line = formatLine(t.line);
    return (
        <td className="ptv__td ptv__td--best">
            <span className="ptv__stack">
                <BestRow side="o" line={line} price={t.best_over_price} book={t.best_over_book} link={t.best_over_book_link}/>
                {hasUnder(t) && (
                    <BestRow side="u" line={line} price={t.best_under_price} book={t.best_under_book} link={t.best_under_book_link}/>
                )}
            </span>
        </td>
    );
}

type BestRowProps = { side: 'o' | 'u'; line: string; price: number; book: string; link?: string | null };

/** «o0.5 / 18.00 [Book]»; если есть ссылка — бейдж букмекера открывает betslip */
function BestRow({ side, line, price, book, link }: BestRowProps) {
    return (
        <span className="ptv__best">
            <span className="ptv__line">{side}{line}</span>
            <span className="ptv__slash">/</span>
            <span className="ptv__price">{price.toFixed(2)}</span>
            {book && (link
                ? <a className="ptv__book ptv__book--link" href={link} target="_blank" rel="noopener noreferrer"
                     title={`Bet at ${book}`}>{book}</a>
                : <span className="ptv__book" title={book}>{book}</span>)}
        </span>
    );
}

/** «O 18.00» / линия / «U …» (если есть) */
function AvgCell({ total: t }: { total: PlayerTotalOddData }) {
    return (
        <td className="ptv__td ptv__td--avg">
            <span className="ptv__stack ptv__stack--avg">
                <span className="ptv__avg"><span className="ptv__side">O</span><span className="ptv__price ptv__price--strong">{t.avg_over_price.toFixed(2)}</span></span>
                <span className="ptv__avg-line">{formatLine(t.line)}</span>
                {hasUnder(t) ? (
                    <span className="ptv__avg"><span className="ptv__side">U</span><span className="ptv__price ptv__price--strong">{t.avg_under_price.toFixed(2)}</span></span>
                ) : (
                    // пустая строка-распорка: линия остаётся по центру, как на скрине
                    <span className="ptv__avg" aria-hidden="true">&nbsp;</span>
                )}
            </span>
        </td>
    );
}

function PolyCell({ total: t }: { total: PlayerTotalOddData }) {
    const v = (p?: number | null) =>
        p == null ? <span className="ptv__dash">–</span> : <span className="ptv__price ptv__price--strong">{p.toFixed(2)}</span>;
    return (
        <td className="ptv__td ptv__td--poly">
            <span className="ptv__stack">
                <span className="ptv__poly">{v(t.polymarket_over_price)}</span>
                {hasUnder(t) && <span className="ptv__poly">{v(t.polymarket_under_price)}</span>}
            </span>
        </td>
    );
}

/* ---------- форматирование ---------- */

/** 0.5 → «0.5», 2 → «2» */
const formatLine = (n: number) => (Number.isInteger(n) ? String(n) : String(+n.toFixed(2)));

/* «11/22 • 5:00PM» в часовом поясе пользователя */
function formatStart(iso: string) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const date = `${d.getMonth() + 1}/${d.getDate()}`;
    const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(' ', '');
    return `${date} • ${time}`;
}
