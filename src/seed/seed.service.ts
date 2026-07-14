import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { readFileSync } from 'fs';
import { join } from 'path';
import { Pokemon } from '../pokemon/pokemon.schema';

@Injectable()
export class SeedService {
  constructor(
    @InjectModel(Pokemon.name) private readonly pokemonModel: Model<Pokemon>,
  ) {}

  async seed(): Promise<{ imported: number }> {
    const filePath = join(__dirname, 'records.json');
    const { pokemon } = JSON.parse(readFileSync(filePath, 'utf-8'));

    const operations = pokemon.map((record) => ({
      updateOne: {
        filter: { id: record.id },
        update: { $set: record },
        upsert: true,
      },
    }));

    await this.pokemonModel.bulkWrite(operations);

    return { imported: pokemon.length };
  }
}
