import { BattlePokemonInput, DerivedStats } from './battle-types';

const DEFAULT_PRIMARY_TYPE = 'Normal';
const DEFAULT_MULTIPLIER = 1;

const BASE_HP = 100;
const HP_PER_KG = 5;
const HP_PER_METER = 10;

const BASE_ATTACK = 30;
const ATTACK_PER_MULTIPLIER = 20;
const ATTACK_PER_TYPE = 5;

const BASE_DEFENSE = 20;
const DEFENSE_PER_KG = 2;

const BASE_SPEED = 100;
const SPEED_PER_METER = 10;
const MIN_SPEED = 1;

const DEFENSE_DAMAGE_FACTOR = 0.4;
const MIN_DAMAGE = 1;
const NORMAL_MODIFIER = 1;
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
    return DEFAULT_MULTIPLIER;
  }

  const validMultipliers = multipliers.filter(
    (value) => typeof value === 'number' && !Number.isNaN(value),
  );

  if (validMultipliers.length === 0) {
    return DEFAULT_MULTIPLIER;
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
    hp: Math.round(BASE_HP + weightKg * HP_PER_KG + heightM * HP_PER_METER),
    attack: Math.round(
      BASE_ATTACK +
        avgMultiplier * ATTACK_PER_MULTIPLIER +
        typeCount * ATTACK_PER_TYPE,
    ),
    defense: Math.round(BASE_DEFENSE + weightKg * DEFENSE_PER_KG),
    speed: Math.round(
      Math.max(MIN_SPEED, BASE_SPEED - weightKg + heightM * SPEED_PER_METER),
    ),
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
  const baseDamage = Math.max(
    MIN_DAMAGE,
    attacker.attack - defender.defense * DEFENSE_DAMAGE_FACTOR,
  );
  let modifier = NORMAL_MODIFIER;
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

  const damage = Math.round(Math.max(MIN_DAMAGE, baseDamage * modifier));

  return { damage, modifier, reason };
}
