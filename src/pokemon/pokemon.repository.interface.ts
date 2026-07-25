import { Pokemon } from './pokemon.schema';

export const POKEMON_REPOSITORY = Symbol('POKEMON_REPOSITORY');

export interface PokemonRepository {
  findAll(): Promise<Pokemon[]>;
  findById(id: number): Promise<Pokemon | null>;
  findByIds(ids: number[]): Promise<Pokemon[]>;
}
