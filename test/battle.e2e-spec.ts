import { INestApplication } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { Server } from 'http';
import request from 'supertest';
import { BattleResult } from '../src/battle/domain/battle-types';
import { SeedService } from '../src/seed/seed.service';
import { createE2eApp } from './create-e2e-app';

describe('Battle (e2e)', () => {
  let app: INestApplication;
  let seedService: SeedService;

  beforeAll(async () => {
    app = await createE2eApp();
    seedService = app.get(SeedService);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    const connection = app.get<Connection>(getConnectionToken());
    await connection.db?.dropDatabase();
  });

  it('POST /battles/simulate returns a battle result with seeded data', async () => {
    const server = app.getHttpServer() as Server;

    await seedService.seed();

    const response = await request(server)
      .post('/battles/simulate')
      .send({ teamA: [1, 4, 7], teamB: [25, 39, 52] })
      .expect(201);

    const body = response.body as BattleResult;

    expect(body.winner).toMatch(/^teamA|teamB$/);
    expect(body.turns).toBeGreaterThan(0);
    expect(body.teamA).toHaveLength(3);
    expect(body.teamB).toHaveLength(3);
    expect(body.log.length).toBeGreaterThan(0);
    expect(body.teamA[0].id).toEqual(expect.any(Number));
    expect(body.teamA[0].name).toEqual(expect.any(String));
    expect(body.teamA[0].remainingHp).toEqual(expect.any(Number));
    expect(body.teamA[0].fainted).toEqual(expect.any(Boolean));
  });
});
