import { Module } from '@nestjs/common';
import { PokemonController } from './pokemon.controller';
import { SeedModule } from 'src/seed/seed.module';
import { MongooseModule } from '@nestjs/mongoose';
import { Pokemon, PokemonSchema } from './pokemon.schema';
import { MongoosePokemonRepository } from './pokemon.repository';
import { POKEMON_REPOSITORY } from './pokemon.repository.interface';
import { PokemonService } from './pokemon.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Pokemon.name, schema: PokemonSchema }]),
    SeedModule,
  ],
  controllers: [PokemonController],
  providers: [
    {
      provide: POKEMON_REPOSITORY,
      useClass: MongoosePokemonRepository,
    },
    PokemonService,
  ],
  exports: [POKEMON_REPOSITORY, PokemonService],
})
export class PokemonModule {}
