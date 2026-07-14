import { applyDecorators } from '@nestjs/common';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsInt,
} from 'class-validator';

function IsPokemonTeam() {
  return applyDecorators(
    IsArray(),
    ArrayMinSize(1),
    ArrayMaxSize(6),
    IsInt({ each: true }),
    ArrayUnique(),
  );
}

export class SimulateBattleDto {
  @IsPokemonTeam()
  teamA: number[];

  @IsPokemonTeam()
  teamB: number[];
}
