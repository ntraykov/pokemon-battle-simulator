import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { POKEMON_REPOSITORY } from './pokemon.repository.interface';
import type { PokemonRepository } from './pokemon.repository.interface';
import { Pokemon } from './pokemon.schema';

@Injectable()
export class PokemonService {
  constructor(
    @Inject(POKEMON_REPOSITORY)
    private readonly pokemonRepository: PokemonRepository,
  ) {}

  findAll(): Promise<Pokemon[]> {
    return this.pokemonRepository.findAll();
  }

  async findById(id: number): Promise<Pokemon> {
    const pokemon = await this.pokemonRepository.findById(id);

    if (!pokemon) {
      throw new NotFoundException(`Pokemon with id ${id} not found`);
    }

    return pokemon;
  }
}
