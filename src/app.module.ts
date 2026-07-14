import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { PokemonModule } from './pokemon/pokemon.module';
import { BattleModule } from './battle/battle.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule.forRootAsync(),
    PokemonModule,
    BattleModule,
  ],
})
export class AppModule {}
