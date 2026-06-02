import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

export type SymbolDocument = HydratedDocument<SymbolEntity>;

// Named SymbolEntity to avoid clashing with the global `Symbol`.
@Schema({ timestamps: true, collection: "symbols" })
export class SymbolEntity {
  @Prop({ required: true, unique: true, trim: true })
  name: string;

  @Prop({ default: false })
  public: boolean;

  @Prop({ default: 0 })
  price: number;

  @Prop({ required: true, unique: true, uppercase: true, trim: true })
  providerSymbol: string;
}

export const SymbolSchema = SchemaFactory.createForClass(SymbolEntity);
