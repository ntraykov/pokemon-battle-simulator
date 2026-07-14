import {
  calculateDamage,
  deriveStats,
  getAverageMultiplier,
  getPrimaryType,
  parseMeasurement,
} from './battle-rules';
import { BattlePokemonInput } from './battle-types';

function createPokemon(
  overrides: Partial<BattlePokemonInput> = {},
): BattlePokemonInput {
  return {
    id: 1,
    name: 'Testmon',
    type: ['Normal'],
    height: '1.0 m',
    weight: '10.0 kg',
    multipliers: [1],
    weaknesses: [],
    ...overrides,
  };
}

describe('battle-rules', () => {
  describe('parseMeasurement', () => {
    it('parses height and weight strings', () => {
      expect(parseMeasurement('0.71 m')).toBe(0.71);
      expect(parseMeasurement('6.9 kg')).toBe(6.9);
    });

    it('returns 0 for invalid values', () => {
      expect(parseMeasurement('unknown')).toBe(0);
    });
  });

  describe('getAverageMultiplier', () => {
    it('defaults to 1 when multipliers are missing or invalid', () => {
      expect(getAverageMultiplier(null)).toBe(1);
      expect(getAverageMultiplier([])).toBe(1);
      expect(getAverageMultiplier([Number.NaN])).toBe(1);
    });

    it('averages valid multipliers', () => {
      expect(getAverageMultiplier([1.2, 1.6])).toBe(1.4);
    });
  });

  describe('getPrimaryType', () => {
    it('uses the first type or Normal as fallback', () => {
      expect(getPrimaryType(['Electric', 'Steel'])).toBe('Electric');
      expect(getPrimaryType([])).toBe('Normal');
      expect(getPrimaryType(undefined)).toBe('Normal');
    });
  });

  describe('deriveStats', () => {
    it('derives stats from pokemon data', () => {
      const stats = deriveStats(
        createPokemon({
          type: ['Grass', 'Poison'],
          height: '0.71 m',
          weight: '6.9 kg',
          multipliers: [1.58],
        }),
      );

      expect(stats).toEqual({
        hp: 142,
        attack: 72,
        defense: 34,
        speed: 100,
        primaryType: 'Grass',
      });
    });
  });

  describe('calculateDamage', () => {
    const attacker = {
      attack: 50,
      primaryType: 'Electric',
    };

    const defender = {
      name: 'Charmander',
      defense: 10,
      types: ['Fire'],
      weaknesses: ['Water', 'Ground', 'Rock'],
    };

    it('applies normal effectiveness by default', () => {
      const result = calculateDamage(attacker, defender);

      expect(result.modifier).toBe(1);
      expect(result.damage).toBe(46);
      expect(result.reason).toBe('Normal effectiveness');
    });

    it('increases damage when defender is weak to attacker type', () => {
      const result = calculateDamage(attacker, {
        ...defender,
        weaknesses: ['Electric'],
      });

      expect(result.modifier).toBe(1.5);
      expect(result.damage).toBe(69);
      expect(result.reason).toBe('Charmander is weak against Electric');
    });

    it('lowers damage when defender resists attacker type', () => {
      const result = calculateDamage(
        { attack: 50, primaryType: 'Fire' },
        defender,
      );

      expect(result.modifier).toBe(0.75);
      expect(result.damage).toBe(35);
      expect(result.reason).toBe('Charmander resists Fire');
    });
  });
});
