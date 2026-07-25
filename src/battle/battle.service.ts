import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Pokemon } from '../pokemon/pokemon.schema';
import { POKEMON_REPOSITORY } from '../pokemon/pokemon.repository.interface';
import type { PokemonRepository } from '../pokemon/pokemon.repository.interface';
import { SimulateBattleDto } from './dto/simulate-battle.dto';
import { BattleEngine } from './domain/battle-engine';
import { BattlePokemonInput, BattleResult } from './domain/battle-types';

@Injectable()
export class BattleService {
  constructor(
    @Inject(POKEMON_REPOSITORY)
    private readonly pokemonRepository: PokemonRepository,
    private readonly battleEngine: BattleEngine,
  ) {}

  async simulate(dto: SimulateBattleDto): Promise<BattleResult> {
    const allIds = [...dto.teamA, ...dto.teamB];
    const pokemon = await this.pokemonRepository.findByIds(allIds);
    const pokemonById = new Map(pokemon.map((entry) => [entry.id, entry]));

    const missingIds = [
      ...new Set(allIds.filter((id) => !pokemonById.has(id))),
    ];

    if (missingIds.length > 0) {
      throw new NotFoundException(
        `Pokemon not found: ${missingIds.join(', ')}`,
      );
    }

    return this.battleEngine.simulate({
      teamA: this.mapTeam(dto.teamA, pokemonById),
      teamB: this.mapTeam(dto.teamB, pokemonById),
    });
  }

  private mapTeam(
    ids: number[],
    pokemonById: Map<number, Pokemon>,
  ): BattlePokemonInput[] {
    return ids.map((id) => this.toBattleInput(pokemonById.get(id)!));
  }

  private toBattleInput(pokemon: Pokemon): BattlePokemonInput {
    return {
      id: pokemon.id,
      name: pokemon.name,
      type: pokemon.type,
      height: pokemon.height,
      weight: pokemon.weight,
      multipliers: pokemon.multipliers,
      weaknesses: pokemon.weaknesses,
    };
  }
}
