import { BattlePokemonInput, DerivedStats } from './battle-types';

const DEFAULT_PRIMARY_TYPE = 'Normal';
const WEAKNESS_MODIFIER = 1.5;
const RESISTANCE_MODIFIER = 0.75;

export function parseMeasurement(value: string): number {
  const match = value.match(/[\d.]+/);
  if (!match) {
    return 0;
  }

  return parseFloat(match[0]);
}

export function getAverageMultiplier(multipliers?: number[] | null): number {
  if (!multipliers || multipliers.length === 0) {
    return 1;
  }

  const validMultipliers = multipliers.filter(
    (value) => typeof value === 'number' && !Number.isNaN(value),
  );

  if (validMultipliers.length === 0) {
    return 1;
  }

  const total = validMultipliers.reduce((sum, value) => sum + value, 0);
  return total / validMultipliers.length;
}

export function getPrimaryType(types: string[] | undefined): string {
  return types?.[0] ?? DEFAULT_PRIMARY_TYPE;
}

export function deriveStats(pokemon: BattlePokemonInput): DerivedStats {
  const heightM = parseMeasurement(pokemon.height);
  const weightKg = parseMeasurement(pokemon.weight);
  const avgMultiplier = getAverageMultiplier(pokemon.multipliers);
  const typeCount = pokemon.type?.length ?? 0;
  const primaryType = getPrimaryType(pokemon.type);

  return {
    hp: Math.round(100 + weightKg * 5 + heightM * 10),
    attack: Math.round(30 + avgMultiplier * 20 + typeCount * 5),
    defense: Math.round(20 + weightKg * 2),
    speed: Math.round(Math.max(1, 100 - weightKg + heightM * 10)),
    primaryType,
  };
}

export interface DamageResult {
  damage: number;
  modifier: number;
  reason: string;
}

export function calculateDamage(
  attacker: Pick<DerivedStats, 'attack' | 'primaryType'>,
  defender: {
    name: string;
    defense: number;
    types: string[];
    weaknesses: string[];
  },
): DamageResult {
  const baseDamage = Math.max(1, attacker.attack - defender.defense * 0.4);
  let modifier = 1;
  let reason = 'Normal effectiveness';

  const isWeak = defender.weaknesses.includes(attacker.primaryType);
  const isResistant = defender.types.includes(attacker.primaryType);

  if (isWeak) {
    modifier *= WEAKNESS_MODIFIER;
    reason = `${defender.name} is weak against ${attacker.primaryType}`;
  }

  if (isResistant) {
    modifier *= RESISTANCE_MODIFIER;
    reason = isWeak
      ? `${defender.name} is weak against ${attacker.primaryType} and resists ${attacker.primaryType}`
      : `${defender.name} resists ${attacker.primaryType}`;
  }

  const damage = Math.round(Math.max(1, baseDamage * modifier));

  return { damage, modifier, reason };
}
