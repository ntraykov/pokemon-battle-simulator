import { Logger } from '@nestjs/common';
import { Command, CommandRunner } from 'nest-commander';
import { SeedService } from './seed.service';

@Command({
  name: 'seed',
  description: 'Seed Pokemon data into MongoDB',
})
export class SeedCommand extends CommandRunner {
  private readonly logger = new Logger(SeedCommand.name);

  constructor(private readonly seedService: SeedService) {
    super();
  }

  async run(): Promise<void> {
    const result = await this.seedService.seed();
    this.logger.log(`Imported ${result.imported} Pokemon`);
  }
}
