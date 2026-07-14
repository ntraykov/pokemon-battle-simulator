export type TeamId = 'teamA' | 'teamB';

export interface BattlePokemonInput {
  id: number;
  name: string;
  type: string[];
  height: string;
  weight: string;
  multipliers?: number[] | null;
  weaknesses: string[];
}

export interface BattleInput {
  teamA: BattlePokemonInput[];
  teamB: BattlePokemonInput[];
}

export interface DerivedStats {
  hp: number;
  attack: number;
  defense: number;
  speed: number;
  primaryType: string;
}

export interface BattleFighter extends DerivedStats {
  team: TeamId;
  pokemonId: number;
  name: string;
  types: string[];
  weaknesses: string[];
  remainingHp: number;
  fainted: boolean;
}

export interface BattleParticipant {
  team: TeamId;
  pokemonId: number;
  name: string;
}

export interface BattleLogEntry {
  turn: number;
  attacker: BattleParticipant;
  defender: BattleParticipant;
  damage: number;
  modifier: number;
  reason: string;
  defenderHpBefore: number;
  defenderHpAfter: number;
  defenderFainted: boolean;
}

export interface BattleTeamResult {
  id: number;
  name: string;
  remainingHp: number;
  fainted: boolean;
}

export interface BattleResult {
  winner: TeamId;
  turns: number;
  teamA: BattleTeamResult[];
  teamB: BattleTeamResult[];
  log: BattleLogEntry[];
}
