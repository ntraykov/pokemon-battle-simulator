import { BattleEngine } from './battle-engine';
import { BattleInput, BattlePokemonInput } from './battle-types';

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

function createTankPokemon(
  id: number,
  name: string,
  teamOverrides: Partial<BattlePokemonInput> = {},
): BattlePokemonInput {
  return createPokemon({
    id,
    name,
    type: ['Steel'],
    height: '2.0 m',
    weight: '100.0 kg',
    multipliers: [1],
    weaknesses: [],
    ...teamOverrides,
  });
}

describe('BattleEngine', () => {
  let engine: BattleEngine;

  beforeEach(() => {
    engine = new BattleEngine();
  });

  it('returns deterministic results for the same input', () => {
    const input: BattleInput = {
      teamA: [
        createPokemon({
          id: 1,
          name: 'Bulbasaur',
          type: ['Grass', 'Poison'],
          height: '0.71 m',
          weight: '6.9 kg',
          multipliers: [1.58],
          weaknesses: ['Fire'],
        }),
      ],
      teamB: [
        createPokemon({
          id: 4,
          name: 'Charmander',
          type: ['Fire'],
          height: '0.61 m',
          weight: '8.5 kg',
          multipliers: [1.65],
          weaknesses: ['Water', 'Ground', 'Rock'],
        }),
      ],
    };

    expect(engine.simulate(input)).toEqual(engine.simulate(input));
  });

  it('applies weakness modifier in battle log', () => {
    const result = engine.simulate({
      teamA: [
        createPokemon({
          id: 25,
          name: 'Pikachu',
          type: ['Electric'],
          height: '0.41 m',
          weight: '6.0 kg',
          multipliers: [2.34],
          weaknesses: ['Ground'],
        }),
      ],
      teamB: [
        createPokemon({
          id: 7,
          name: 'Squirtle',
          type: ['Water'],
          height: '0.51 m',
          weight: '9.0 kg',
          multipliers: [1.67],
          weaknesses: ['Electric', 'Grass'],
        }),
      ],
    });

    expect(result.log.some((entry) => entry.modifier === 1.5)).toBe(true);
  });

  it('applies resistance modifier in battle log', () => {
    const result = engine.simulate({
      teamA: [
        createPokemon({
          id: 4,
          name: 'Charmander',
          type: ['Fire'],
          height: '0.61 m',
          weight: '8.5 kg',
          multipliers: [1.65],
          weaknesses: ['Water', 'Ground', 'Rock'],
        }),
      ],
      teamB: [
        createPokemon({
          id: 5,
          name: 'Charmeleon',
          type: ['Fire'],
          height: '1.1 m',
          weight: '19.0 kg',
          multipliers: [1.64],
          weaknesses: ['Water', 'Ground', 'Rock'],
        }),
      ],
    });

    expect(result.log.some((entry) => entry.modifier === 0.75)).toBe(true);
  });

  it('replaces fainted pokemon with the next team member', () => {
    const result = engine.simulate({
      teamA: [
        createPokemon({
          id: 1,
          name: 'Weakling',
          type: ['Normal'],
          height: '0.5 m',
          weight: '5.0 kg',
          multipliers: [1],
          weaknesses: ['Electric'],
        }),
        createPokemon({
          id: 2,
          name: 'Backup',
          type: ['Normal'],
          height: '1.5 m',
          weight: '80.0 kg',
          multipliers: [1],
          weaknesses: [],
        }),
      ],
      teamB: [
        createPokemon({
          id: 99,
          name: 'Raichu',
          type: ['Electric'],
          height: '0.8 m',
          weight: '30.0 kg',
          multipliers: [2],
          weaknesses: [],
        }),
      ],
    });

    expect(result.teamA[0].fainted).toBe(true);
    expect(
      result.log.some(
        (entry) =>
          entry.attacker.pokemonId === 2 || entry.defender.pokemonId === 2,
      ),
    ).toBe(true);
  });

  it('ends with the correct winner', () => {
    const result = engine.simulate({
      teamA: [
        createPokemon({
          id: 10,
          name: 'Champion',
          type: ['Electric'],
          height: '1.0 m',
          weight: '40.0 kg',
          multipliers: [2.5],
          weaknesses: [],
        }),
      ],
      teamB: [
        createPokemon({
          id: 20,
          name: 'Rival',
          type: ['Normal'],
          height: '0.5 m',
          weight: '5.0 kg',
          multipliers: [1],
          weaknesses: ['Electric'],
        }),
      ],
    });

    expect(result.winner).toBe('teamA');
    expect(result.teamB[0].fainted).toBe(true);
    expect(result.teamA[0].fainted).toBe(false);
  });

  it('stops at the max turn limit', () => {
    const result = engine.simulate({
      teamA: [createTankPokemon(1, 'TankA')],
      teamB: [createTankPokemon(2, 'TankB')],
    });

    expect(result.turns).toBe(500);
    expect(result.teamA[0].fainted).toBe(false);
    expect(result.teamB[0].fainted).toBe(false);
    expect(result.winner).toBe('teamA');
  });
});
