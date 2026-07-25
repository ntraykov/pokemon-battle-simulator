import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import type { PokemonRepository } from './pokemon.repository.interface';
import { Pokemon } from './pokemon.schema';

@Injectable()
export class MongoosePokemonRepository implements PokemonRepository {
  constructor(
    @InjectModel(Pokemon.name)
    private readonly pokemonModel: Model<Pokemon>,
  ) {}

  findAll(): Promise<Pokemon[]> {
    return this.pokemonModel.find().sort({ id: 1 }).lean().exec();
  }

  findById(id: number): Promise<Pokemon | null> {
    return this.pokemonModel.findOne({ id }).lean().exec();
  }

  findByIds(ids: number[]): Promise<Pokemon[]> {
    return this.pokemonModel
      .find({ id: { $in: ids } })
      .sort({ id: 1 })
      .lean()
      .exec();
  }
}
