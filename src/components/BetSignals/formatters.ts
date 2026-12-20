import { SignalBet } from "../../common/BetSignals";

/** "1st_innings" -> "1ST INNINGS" */
export const humanize = (value?: string | null): string =>
    (value ?? "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim().toUpperCase();

export const clamp = (v: number, min = 0, max = 100): number =>
    Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : min;

export const formatPct = (v: number, digits = 1): string =>
    Number.isFinite(v) ? `${v.toFixed(digits)}%` : "—";

export const formatEdge = (v: number): string =>
    Number.isFinite(v) ? `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(1)}%` : "—";

/** 175.5 -> "175.5", -1.25 -> "-1.25", 8 -> "8" */
export const formatLine = (line: number): string => String(Number(line.toFixed(2)));

/* ---------- readable market label ---------- */

/** Raw API values -> labels. Add your own keys here (lowercase, "_" or "-" separated). */
const INTERVAL_LABELS: Record<string, string> = {
    fulltime: "FULL TIME",
    full_time: "FULL TIME",
    match: "MATCH",
    "1st_innings": "1ST INNINGS",
    "2nd_innings": "2ND INNINGS",
    powerplay: "POWERPLAY",
};

/** market_kind: the bet type */
const MARKET_LABELS: Record<string, string> = {
    "1x2": "MATCH WINNER",
    moneyline: "MATCH WINNER",
    winner: "MATCH WINNER",
    total: "TOTAL",
    totals: "TOTAL",
    over_under: "TOTAL",
    handicap: "HANDICAP",
    asian_handicap: "ASIAN HANDICAP",
};

/** Markets where result_kind adds nothing ("MATCH WINNER", not "MATCH WINNER RUNS") */
const NO_RESULT_MARKETS = new Set(["MATCH WINNER"]);

/** result_kind: what is counted */
const RESULT_KIND_LABELS: Record<string, string> = {
    runs: "RUNS",
    wickets: "WICKETS",
    sixes: "SIXES",
    fours: "FOURS",
    boundaries: "BOUNDARIES",
    extras: "EXTRAS",
    goals: "GOALS",
    points: "POINTS",
};

const key = (v?: string | null): string =>
    (v ?? "").trim().toLowerCase().replace(/[\s-]+/g, "_");

const label = (map: Record<string, string>, v?: string | null): string =>
    map[key(v)] ?? humanize(v);

/** selection_kind as it comes from the API, plus the line: "home" / "over 175.5" / "away -1.25" */
export function formatSelection(s: SignalBet): string {
    const raw = (s.selection_kind?.trim() ? s.selection_kind : s.selection_config ?? "").trim();
    const hasLine = Number.isFinite(s.line) && s.line !== 0;
    if (!hasLine) return raw;

    const k = key(raw);
    const isTotal = k === "over" || k === "under";
    const line = isTotal ? formatLine(s.line) : `${s.line > 0 ? "+" : ""}${formatLine(s.line)}`;
    return [raw, line].filter(Boolean).join(" ");
}

/** market_kind + result_kind -> "TOTAL RUNS" / "HANDICAP WICKETS" / "MATCH WINNER" */
export function formatMarketType(s: SignalBet): string {
    const market = label(MARKET_LABELS, s.market_kind);
    const result = label(RESULT_KIND_LABELS, s.result_kind);
    if (!result || NO_RESULT_MARKETS.has(market) || market.includes(result)) return market;
    if (!market || result.includes(market)) return result;
    return `${market} ${result}`;
}

/** "1ST INNINGS · TOTAL RUNS · OVER 175.5" / "JOE ROOT · RUNS · OVER 38.5" / "FULL TIME · MATCH WINNER · AUSTRALIA" */
export function formatMarket(s: SignalBet): string {
    return [
        s.is_player_market && s.player ? s.player.toUpperCase() : "",
        label(INTERVAL_LABELS, s.interval_kind),
        formatMarketType(s),
        formatSelection(s),
    ]
        .filter(Boolean)
        .join(" · ");
}

/** Odds 1.95 -> implied probability 51.3 */
export const impliedPct = (price: number): number =>
    Number.isFinite(price) && price > 1 ? 100 / price : NaN;

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const pad2 = (n: number): string => String(n).padStart(2, "0");

/** ISO -> "20 DEC 14:30" (English, 24h, user's local time zone) */
export function formatStart(iso: string): string {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return `${pad2(d.getDate())} ${MONTHS[d.getMonth()]} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/** minutes -> "TOSS 18M" / "TOSS 2H 05M"; 0 or less -> null (badge hidden) */
export function formatToss(minutes: number): string | null {
    if (!Number.isFinite(minutes) || minutes <= 0) return null;
    const total = Math.round(minutes);
    if (total < 60) return `TOSS ${total}M`;
    const h = Math.floor(total / 60);
    const m = total % 60;
    return m ? `TOSS ${h}H ${String(m).padStart(2, "0")}M` : `TOSS ${h}H`;
}
