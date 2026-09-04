interface ExternalProviders {
    // TODO: определить поля в зависимости от структуры
}

export interface Fixture {
    /** Один матч */
    fixtureId: string;
    sportId: number;
    sportName: string;

    // Турнир / категория / сезон
    tournamentId: number;
    tournamentName: string;
    tournamentSlug?: string | null;
    categoryName: string;
    categorySlug?: string | null;
    seasonId?: number | null; // в данных встречается null

    // Участники
    participant1Id: number;
    participant1Name: string;
    participant1ShortName?: string | null;
    participant1Abbr?: string | null;
    participant2Id: number;
    participant2Name: string;
    participant2ShortName?: string | null;
    participant2Abbr?: string | null;

    // Статус (в выборке только "Pre-Game" / 0 — при желании можно завести union-тип)
    statusId: number;
    statusName: string;
    hasOdds: boolean;

    // Время (ISO 8601 строки; парсите в Date при необходимости)
    startTime: string; // ISO datetime
    trueStartTime?: string | null;
    trueEndTime?: string | null;
    fetchedAt?: string | null;
    updatedAt: string;

    externalProviders?: ExternalProviders | null;
}

export default interface FixturesResponse {
    all_fixtures: Fixture[];
}