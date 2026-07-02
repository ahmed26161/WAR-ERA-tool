export interface CountryData {
  id: string;
  name: string;
  nameAr?: string; // Optional Arabic name
  dailyDamage: string; // e.g., "M109.99"
  topDailyDamage: string; // e.g., "M109.99"
  pilledPlayers: number;
  warPlayers: number;
}

export interface MUData {
  id: string;
  name: string;
  dailyDamage: string; // e.g., "M16.4"
  topDailyDamage: string; // e.g., "M37.90"
  pilledPlayers: number;
  warPlayers: number;
}

export interface ReportState {
  countries: CountryData[];
  mus: MUData[];
  reportDate: string; // e.g. "2026-07-01" or similar
}
