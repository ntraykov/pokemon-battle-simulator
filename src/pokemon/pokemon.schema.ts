import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema()
export class Evolution {
  @Prop({ required: true })
  num: string;

  @Prop({ required: true })
  name: string;
}

const EvolutionSchema = SchemaFactory.createForClass(Evolution);

@Schema()
export class Pokemon {
  @Prop({ required: true, unique: true })
  id: number;

  @Prop({ required: true })
  num: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  img: string;

  @Prop({ type: [String], required: true })
  type: string[];

  @Prop({ required: true })
  height: string;

  @Prop({ required: true })
  weight: string;

  @Prop({ required: true })
  candy: string;

  @Prop()
  candy_count?: number;

  @Prop({ required: true })
  egg: string;

  @Prop({ required: true })
  spawn_chance: number;

  @Prop({ required: true })
  avg_spawns: number;

  @Prop({ required: true })
  spawn_time: string;

  @Prop({ type: [Number], default: null })
  multipliers?: number[] | null;

  @Prop({ type: [String], required: true })
  weaknesses: string[];

  @Prop({ type: [EvolutionSchema] })
  next_evolution?: Evolution[];

  @Prop({ type: [EvolutionSchema] })
  prev_evolution?: Evolution[];
}

export type PokemonDocument = HydratedDocument<Pokemon>;
export const PokemonSchema = SchemaFactory.createForClass(Pokemon);
