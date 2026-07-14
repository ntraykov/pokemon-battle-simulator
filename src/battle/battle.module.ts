import { Module } from '@nestjs/common';
import { PokemonModule } from '../pokemon/pokemon.module';
import { BattleController } from './battle.controller';
import { BattleService } from './battle.service';
import { BattleEngine } from './domain/battle-engine';

@Module({
  imports: [PokemonModule],
  controllers: [BattleController],
  providers: [BattleService, BattleEngine],
})
export class BattleModule {}
