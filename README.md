# Pokemon Battle Simulator API

A REST API that loads a Pokemon GO Pokedex dataset into MongoDB and simulates deterministic battles between two teams.

## Tech stack

- Node.js
- TypeScript
- NestJS
- MongoDB
- Mongoose
- Docker
- Jest

## Challenge summary

The API exposes endpoints to list Pokemon and simulate battles. Pokemon data is seeded via a Nest Commander CLI command. Battle stats are **derived** from dataset fields (height, weight, types, multipliers, weaknesses) because the JSON file does not include official battle stats like HP, attack, or moves.

## Getting started

Copy the environment file and start the stack:

```bash
cp .env.example .env
docker compose up -d --build
```

The API runs at `http://localhost:3000`.

`.env` uses `pokemon_db` as the MongoDB host (Docker network hostname for the mongo container).

Seed the database, then run a battle:

```bash
# Host (needs Mongo on localhost — set MONGO_URI accordingly)
npm run seed

# Or inside the running app container
docker compose exec app node dist/cli.js seed

curl -X POST http://localhost:3000/battles/simulate \
  -H "Content-Type: application/json" \
  -d '{"teamA":[1,4,7],"teamB":[25,39,52]}'
```

`npm run seed` runs the Nest Commander `seed` command, which upserts Pokemon by `id` (idempotent).

## API endpoints

### `GET /pokemon`

Returns all Pokemon.

### `GET /pokemon/:id`

Returns one Pokemon by dataset `id`.

### `POST /battles/simulate`

Request:

```json
{
  "teamA": [1, 4, 7],
  "teamB": [25, 39, 52]
}
```

Rules:

- `teamA` and `teamB` are required
- Each team has 1 to 6 integer Pokemon ids
- No duplicate ids within the same team
- All ids must exist in MongoDB
- Teams may share the same Pokemon ids across sides

## Why stats are derived

The provided dataset contains fields like `height`, `weight`, `type`, `multipliers`, and `weaknesses`, but not official combat stats. The battle engine computes simple stats at runtime so the rules stay transparent and testable. Derived stats are **not** stored in MongoDB.

### Stat formulas

Parse measurements from strings:

- `"0.71 m"` -> `0.71`
- `"6.9 kg"` -> `6.9`

| Stat | Formula |
|------|---------|
| HP | `round(100 + weightKg * 5 + heightM * 10)` |
| Attack | `round(30 + avgMultiplier * 20 + typeCount * 5)` |
| Defense | `round(20 + weightKg * 2)` |
| Speed | `round(max(1, 100 - weightKg + heightM * 10))` |

- `avgMultiplier`: average of `multipliers` array, or `1` if missing, empty, or invalid
- `primaryType`: first value in `type` array, or `"Normal"` if missing

### Damage

- `baseDamage = max(1, attacker.attack - defender.defense * 0.4)`
- If `defender.weaknesses` includes `attacker.primaryType`: multiply by `1.5`
- If `defender.type` includes `attacker.primaryType`: multiply by `0.75`
- `finalDamage = round(max(1, baseDamage * modifier))`

Both weakness and resistance can apply in the same hit.

## Battle rules

1. Load both teams and preserve input order.
2. The first non-fainted Pokemon from each team fights.
3. Each Pokemon starts with derived HP.
4. Each round, the faster Pokemon attacks first.
5. If the defender survives, it counter-attacks in the same round.
6. When a Pokemon faints, the next Pokemon from that team enters.
7. Battle ends when one team has no Pokemon left.
8. Max round limit: **500** (tie-break: more alive Pokemon, then total remaining HP, then `teamA`).

## Example battle response

```json
{
  "winner": "teamA",
  "turns": 12,
  "teamA": [
    {
      "id": 1,
      "name": "Bulbasaur",
      "remainingHp": 45,
      "fainted": false
    }
  ],
  "teamB": [
    {
      "id": 25,
      "name": "Pikachu",
      "remainingHp": 0,
      "fainted": true
    }
  ],
  "log": []
}
```

## Run tests

Unit tests (no running app required):

```bash
npm test
```

E2E tests use a separate database (`pokemon_test`) and are meant to run on the host with MongoDB available at `localhost:27017`. If Mongo is only running inside Docker without a published port, run unit tests only.

```bash
npm run test:e2e
```

## Assumptions

- Pokemon are identified by dataset `id`, not name.
- The seed file is `src/seed/records.json` (Pokemon GO Pokedex, generation 1).
- Speed ties go to `teamA`; same-team ties go to the lower `pokemonId`.
- Cross-team duplicate Pokemon ids are allowed.
- Missing Pokemon ids in battle requests return `404`.
- Invalid request bodies return `400` via global validation.
