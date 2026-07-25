import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { BattleService } from './battle.service';
import { BattleEngine } from './domain/battle-engine';
import { POKEMON_REPOSITORY } from '../pokemon/pokemon.repository.interface';

describe('BattleService', () => {
  let service: BattleService;
  let pokemonRepository: { findByIds: jest.Mock };
  let battleEngine: { simulate: jest.Mock };

  beforeEach(async () => {
    pokemonRepository = {
      findByIds: jest.fn(),
    };
    battleEngine = {
      simulate: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BattleService,
        { provide: POKEMON_REPOSITORY, useValue: pokemonRepository },
        { provide: BattleEngine, useValue: battleEngine },
      ],
    }).compile();

    service = module.get<BattleService>(BattleService);
  });

  it('throws when pokemon ids are missing', async () => {
    pokemonRepository.findByIds.mockResolvedValue([
      {
        id: 1,
        name: 'Bulbasaur',
        type: ['Grass'],
        height: '0.71 m',
        weight: '6.9 kg',
        weaknesses: [],
      },
    ]);

    await expect(
      service.simulate({ teamA: [1], teamB: [999] }),
    ).rejects.toThrow(NotFoundException);
  });

  it('calls battle engine with teams in input order', async () => {
    const bulbasaur = {
      id: 1,
      name: 'Bulbasaur',
      type: ['Grass', 'Poison'],
      height: '0.71 m',
      weight: '6.9 kg',
      multipliers: [1.58],
      weaknesses: ['Fire'],
    };
    const pikachu = {
      id: 25,
      name: 'Pikachu',
      type: ['Electric'],
      height: '0.41 m',
      weight: '6.0 kg',
      multipliers: [2.34],
      weaknesses: ['Ground'],
    };

    pokemonRepository.findByIds.mockResolvedValue([pikachu, bulbasaur]);
    battleEngine.simulate.mockReturnValue({ winner: 'teamA' });

    await service.simulate({ teamA: [1], teamB: [25] });

    expect(battleEngine.simulate).toHaveBeenCalledWith({
      teamA: [
        {
          id: 1,
          name: 'Bulbasaur',
          type: ['Grass', 'Poison'],
          height: '0.71 m',
          weight: '6.9 kg',
          multipliers: [1.58],
          weaknesses: ['Fire'],
        },
      ],
      teamB: [
        {
          id: 25,
          name: 'Pikachu',
          type: ['Electric'],
          height: '0.41 m',
          weight: '6.0 kg',
          multipliers: [2.34],
          weaknesses: ['Ground'],
        },
      ],
    });
  });
});
