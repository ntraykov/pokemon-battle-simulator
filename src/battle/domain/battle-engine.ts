import { Injectable } from '@nestjs/common';
import { calculateDamage, deriveStats } from './battle-rules';
import {
  BattleFighter,
  BattleInput,
  BattleLogEntry,
  BattlePokemonInput,
  BattleResult,
  BattleTeamResult,
  TeamId,
} from './battle-types';

const MAX_TURNS = 500;

@Injectable()
export class BattleEngine {
  simulate(input: BattleInput): BattleResult {
    const teamA = input.teamA.map((pokemon) =>
      this.createFighter('teamA', pokemon),
    );
    const teamB = input.teamB.map((pokemon) =>
      this.createFighter('teamB', pokemon),
    );
    const log: BattleLogEntry[] = [];
    let turns = 0;

    while (turns < MAX_TURNS) {
      const fighterA = this.getActiveFighter(teamA);
      const fighterB = this.getActiveFighter(teamB);

      if (!fighterA || !fighterB) {
        break;
      }

      turns += 1;
      const [firstAttacker, secondAttacker] = this.orderAttackers(
        fighterA,
        fighterB,
      );

      this.performAttack(firstAttacker, secondAttacker, turns, log);

      if (!secondAttacker.fainted) {
        this.performAttack(secondAttacker, firstAttacker, turns, log);
      }
    }

    const winner = this.determineWinner(teamA, teamB);

    return {
      winner,
      turns,
      teamA: this.toTeamResult(teamA),
      teamB: this.toTeamResult(teamB),
      log,
    };
  }

  private createFighter(
    team: TeamId,
    pokemon: BattlePokemonInput,
  ): BattleFighter {
    const stats = deriveStats(pokemon);

    return {
      team,
      pokemonId: pokemon.id,
      name: pokemon.name,
      types: pokemon.type ?? [],
      weaknesses: pokemon.weaknesses ?? [],
      ...stats,
      remainingHp: stats.hp,
      fainted: false,
    };
  }

  private getActiveFighter(team: BattleFighter[]): BattleFighter | null {
    return team.find((fighter) => !fighter.fainted) ?? null;
  }

  private orderAttackers(
    fighterA: BattleFighter,
    fighterB: BattleFighter,
  ): [BattleFighter, BattleFighter] {
    if (fighterA.speed > fighterB.speed) {
      return [fighterA, fighterB];
    }

    if (fighterB.speed > fighterA.speed) {
      return [fighterB, fighterA];
    }

    if (fighterA.team === fighterB.team) {
      return fighterA.pokemonId <= fighterB.pokemonId
        ? [fighterA, fighterB]
        : [fighterB, fighterA];
    }

    return fighterA.team === 'teamA'
      ? [fighterA, fighterB]
      : [fighterB, fighterA];
  }

  private performAttack(
    attacker: BattleFighter,
    defender: BattleFighter,
    turn: number,
    log: BattleLogEntry[],
  ): void {
    if (attacker.fainted || defender.fainted) {
      return;
    }

    const defenderHpBefore = defender.remainingHp;
    const { damage, modifier, reason } = calculateDamage(attacker, defender);

    defender.remainingHp = Math.max(0, defender.remainingHp - damage);

    if (defender.remainingHp === 0) {
      defender.fainted = true;
    }

    log.push({
      turn,
      attacker: {
        team: attacker.team,
        pokemonId: attacker.pokemonId,
        name: attacker.name,
      },
      defender: {
        team: defender.team,
        pokemonId: defender.pokemonId,
        name: defender.name,
      },
      damage,
      modifier,
      reason,
      defenderHpBefore,
      defenderHpAfter: defender.remainingHp,
      defenderFainted: defender.fainted,
    });
  }

  private determineWinner(
    teamA: BattleFighter[],
    teamB: BattleFighter[],
  ): TeamId {
    const aliveA = teamA.filter((fighter) => !fighter.fainted);
    const aliveB = teamB.filter((fighter) => !fighter.fainted);

    if (aliveA.length > aliveB.length) {
      return 'teamA';
    }

    if (aliveB.length > aliveA.length) {
      return 'teamB';
    }

    const remainingHpA = aliveA.reduce(
      (sum, fighter) => sum + fighter.remainingHp,
      0,
    );
    const remainingHpB = aliveB.reduce(
      (sum, fighter) => sum + fighter.remainingHp,
      0,
    );

    if (remainingHpA > remainingHpB) {
      return 'teamA';
    }

    if (remainingHpB > remainingHpA) {
      return 'teamB';
    }

    return 'teamA';
  }

  private toTeamResult(team: BattleFighter[]): BattleTeamResult[] {
    return team.map((fighter) => ({
      id: fighter.pokemonId,
      name: fighter.name,
      remainingHp: fighter.remainingHp,
      fainted: fighter.fainted,
    }));
  }
}
