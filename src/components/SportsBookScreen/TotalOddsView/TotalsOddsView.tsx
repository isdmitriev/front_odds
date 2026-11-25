import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { IconStar, IconSquarePlus } from '@tabler/icons-react';
import './totals-odds-view.css';

/* Модели с бэка. Если типы уже описаны у тебя — импортируй свои и удали эти. */
export interface TotalOddData {
    line: number;
    best_over_price: number;
    best_under_price: number;
    avg_over_price: number;
    avg_under_price: number;
    best_over_book: string;
    best_under_book: string;
    best_over_book_link: string | null;
    best_under_book_link: string | null;
    polymarket_over_price?: number | null;
    polymarket_under_price?: number | null;
}

export interface TotalOddsData {
    fixture_id: string;
    home_team: string;
    away_team: string;
    event_name: string;
    total_type:string;
    table_name: string;


    start_time: string; // ISO 8601
    totals?: TotalOddData[];
    team_name?: string;
    player_name?: string;
}

type Props = {
    games: TotalOddsData[];
    /** Путь по клику на команду. Поменяй под свой роут. */
    getOddsPath?: (fixtureId: string, tableName?: string | null) => string;
    /** Если переданы — под датой появляются звёздочка и плюс */
    onFavorite?: (game: TotalOddsData) => void;
    onAdd?: (game: TotalOddsData) => void;
    emptyText?: string;
};

// Читается так: useParams<{ fixture_id }>() и searchParams.get('table_name')
const defaultOddsPath = (fixtureId: string, tableName?: string | null) =>
    `/odds/event-odds/${encodeURIComponent(fixtureId)}` +
    (tableName ? `?table_name=${encodeURIComponent(tableName)}` : '');

export default function TotalsOddsView({
    games,
    getOddsPath = defaultOddsPath,
    onFavorite,
    onAdd,
    emptyText = 'No games',
}: Props) {
    const sorted = useMemo(
        () => [...games].sort((a, b) => Date.parse(a.start_time) - Date.parse(b.start_time)),
        [games],
    );

    if (!sorted.length) return <div className="tov__empty">{emptyText}</div>;

    return (
        <div className="tov">
            <div className="tov__scroll">
                <table className="tov__table">
                    <thead>
                        <tr>
                            <th className="tov__th tov__th--date" scope="col"><span className="tov__sr">Start</span></th>
                            <th className="tov__th tov__th--num" scope="col">#</th>
                            <th className="tov__th tov__th--team" scope="col">Team</th>
                            <th className="tov__th tov__th--best" scope="col">Best odds</th>
                            <th className="tov__th tov__th--avg" scope="col">Avg odds</th>
                            <th className="tov__th tov__th--poly" scope="col">Polymarket</th>
                        </tr>
                    </thead>

                    {/* один tbody на матч */}
                    {sorted.map((g, gi) => (
                        <GameRows
                            key={g.fixture_id}
                            game={g}
                            index={gi}
                            path={getOddsPath(g.fixture_id, g.table_name)}
                            onFavorite={onFavorite}
                            onAdd={onAdd}
                        />
                    ))}
                </table>
            </div>
        </div>
    );
}

/* ---------- строки одного матча ---------- */

type GameRowsProps = {
    game: TotalOddsData;
    index: number;
    path: string;
    onFavorite?: (game: TotalOddsData) => void;
    onAdd?: (game: TotalOddsData) => void;
};

function GameRows({ game, index, path, onFavorite, onAdd }: GameRowsProps) {
    const lines = useMemo(
        () => [...(game.totals ?? [])].sort((a, b) => a.line - b.line),
        [game.totals],
    );

    const head = (
        <>
            <td className="tov__td tov__td--date" rowSpan={2}>
                <span className="tov__date">{formatStart(game.start_time)}</span>                {(onFavorite || onAdd) && (
                    <span className="tov__actions">
                        {onFavorite && (
                            <button type="button" className="tov__icon-btn" title="Add to favorites"
                                    aria-label="Add to favorites" onClick={() => onFavorite(game)}>
                                <IconStar size={18} stroke={1.5}/>
                            </button>
                        )}
                        {onAdd && (
                            <button type="button" className="tov__icon-btn" title="Add"
                                    aria-label="Add" onClick={() => onAdd(game)}>
                                <IconSquarePlus size={18} stroke={1.5}/>
                            </button>
                        )}
                    </span>
                )}
            </td>
            <td className="tov__td tov__td--num" rowSpan={2}>{index + 1}</td>
        </>
    );

    // нет линий — матч одной парой строк с прочерками
    if (!lines.length) {
        return (
            <tbody className="tov__game">
                <tr className="tov__tr tov__tr--main tov__tr--over tov__tr--first">
                    {head}
                    <TeamCell name={game.home_team} to={path}/>
                    <td className="tov__td tov__dash" colSpan={3} rowSpan={2}>No totals</td>
                </tr>
                <tr className="tov__tr tov__tr--main tov__tr--under">
                    <TeamCell name={game.away_team} to={path}/>
                </tr>
            </tbody>
        );
    }

    return (
        <tbody className="tov__game">
            {lines.map((t, li) => {
                // первый блок — «главный» (дата, #, команды); остальные чередуются
                const tone = li === 0 ? 'tov__tr--main' : li % 2 === 1 ? 'tov__tr--a' : 'tov__tr--b';
                return (
                    <LineRows
                        key={t.line}
                        total={t}
                        tone={tone}
                        first={li === 0}
                        head={li === 0 ? head : undefined}
                        home={li === 0 ? <TeamCell name={game.home_team} to={path}/> : undefined}
                        away={li === 0 ? <TeamCell name={game.away_team} to={path}/> : undefined}
                    />
                );
            })}
        </tbody>
    );
}

/* ---------- блок одной линии: Over + Under ---------- */

type LineRowsProps = {
    total: TotalOddData;
    tone: string;
    first: boolean;
    head?: React.ReactNode;
    home?: React.ReactNode;
    away?: React.ReactNode;
};

function LineRows({ total: t, tone, first, head, home, away }: LineRowsProps) {
    const line = formatLine(t.line);
    return (
        <>
            <tr className={`tov__tr ${tone} tov__tr--over${first ? ' tov__tr--first' : ''}`}>
                {first ? head : (
                    <>
                        <td className="tov__td tov__td--blank" rowSpan={2}/>
                        <td className="tov__td tov__td--blank" rowSpan={2}/>
                    </>
                )}
                {first ? home : <td className="tov__td tov__td--blank tov__td--team" rowSpan={2}/>}
                <BestCell side="o" line={line} price={t.best_over_price} book={t.best_over_book} link={t.best_over_book_link}/>
                <AvgCell side="o" line={line} price={t.avg_over_price}/>
                <PolyCell price={t.polymarket_over_price}/>
            </tr>
            <tr className={`tov__tr ${tone} tov__tr--under`}>
                {first && away}
                <BestCell side="u" line={line} price={t.best_under_price} book={t.best_under_book} link={t.best_under_book_link}/>
                <AvgCell side="u" line={line} price={t.avg_under_price}/>
                <PolyCell price={t.polymarket_under_price}/>
            </tr>
        </>
    );
}

/* ---------- ячейки ---------- */

function TeamCell({ name, to }: { name: string; to: string }) {
    return (
        <td className="tov__td tov__td--team">
            <Link className="tov__team" to={to} title={name}>{name}</Link>
        </td>
    );
}

type BestProps = { side: 'o' | 'u'; line: string; price: number; book: string; link: string | null };

/** «o294.5 / 1.85 [Book]»; если есть ссылка — бейдж букмекера открывает betslip */
function BestCell({ side, line, price, book, link }: BestProps) {
    return (
        <td className="tov__td tov__td--best">
            <span className="tov__best">
                <span className="tov__line">{side}{line}</span>
                <span className="tov__slash">/</span>
                <span className="tov__price">{price.toFixed(2)}</span>
                {book && (link
                    ? <a className="tov__book tov__book--link" href={link} target="_blank" rel="noopener noreferrer"
                         title={`Bet at ${book}`}>{book}</a>
                    : <span className="tov__book" title={book}>{book}</span>)}
            </span>
        </td>
    );
}

function AvgCell({ side, line, price }: { side: 'o' | 'u'; line: string; price: number }) {
    return (
        <td className="tov__td tov__td--avg">
            <span className="tov__avg">
                <span className="tov__line">{side}{line}</span>
                <span className="tov__price">{price.toFixed(2)}</span>
            </span>
        </td>
    );
}

function PolyCell({ price }: { price?: number | null }) {
    return (
        <td className="tov__td tov__td--poly">
            {price == null ? <span className="tov__dash">–</span> : <span className="tov__price tov__price--strong">{price.toFixed(2)}</span>}
        </td>
    );
}

/* ---------- форматирование ---------- */

/** 294.5 → «294.5», 300 → «300» */
const formatLine = (n: number) => (Number.isInteger(n) ? String(n) : String(+n.toFixed(2)));

/* «11/14 • 6:40AM» в часовом поясе пользователя */
function formatStart(iso: string) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const date = `${d.getMonth() + 1}/${d.getDate()}`;
    const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(' ', '');
    return `${date} • ${time}`;
}
