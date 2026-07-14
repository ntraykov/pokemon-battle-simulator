import { Body, Controller, Post } from '@nestjs/common';
import { BattleService } from './battle.service';
import { SimulateBattleDto } from './dto/simulate-battle.dto';

@Controller('battles')
export class BattleController {
  constructor(private readonly battleService: BattleService) {}

  @Post('simulate')
  simulate(@Body() dto: SimulateBattleDto) {
    return this.battleService.simulate(dto);
  }
}
