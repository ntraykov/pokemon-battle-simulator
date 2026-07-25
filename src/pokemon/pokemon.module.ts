import { Module } from '@nestjs/common';
import { PokemonController } from './pokemon.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Pokemon, PokemonSchema } from './pokemon.schema';
import { PokemonRepository } from './pokemon.repository';
import { PokemonService } from './pokemon.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Pokemon.name, schema: PokemonSchema }]),
  ],
  controllers: [PokemonController],
  providers: [PokemonRepository, PokemonService],
  exports: [PokemonRepository, PokemonService],
})
export class PokemonModule {}
