export interface Tournament{
    tournamentId:number;
    tournamentName:string;
    categoryName:string;
    futureFixtures:number;
    upcomingFixtures:number;
    liveFixtures:number;
}
export interface TournamentsList{
    all_tournaments:Tournament[];
}