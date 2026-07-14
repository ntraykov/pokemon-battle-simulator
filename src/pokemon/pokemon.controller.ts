import { Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { SeedService } from '../seed/seed.service';
import { PokemonService } from './pokemon.service';

@Controller('pokemon')
export class PokemonController {
  constructor(
    private readonly seedService: SeedService,
    private readonly pokemonService: PokemonService,
  ) {}

  @Post('seed')
  async seed() {
    return this.seedService.seed();
  }

  @Get()
  findAll() {
    return this.pokemonService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.pokemonService.findById(id);
  }
}
