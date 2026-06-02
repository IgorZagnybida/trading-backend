import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { Role } from "../../../common/enums/role.enum";

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  // select:false -> never leaks unless explicitly .select('+passwordHash')
  @Prop({ required: true, select: false })
  passwordHash: string;

  @Prop({ type: String, enum: Role, default: Role.Client, index: true })
  role: Role;

  @Prop({ type: String, select: false, default: null })
  refreshTokenHash: string | null;

  @Prop({ default: true })
  socketEnabled: boolean;
}

export const UserSchema = SchemaFactory.createForClass(User);
