import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { User, UserDocument } from "./schemas/user.schema";
import { Role } from "../../common/enums/role.enum";

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
  ) {}

  create(data: { email: string; passwordHash: string; role?: Role }) {
    return this.userModel.create(data);
  }

  findById(id: string) {
    return this.userModel.findById(id).exec();
  }

  findByEmailWithSecret(email: string) {
    return this.userModel.findOne({ email }).select("+passwordHash").exec();
  }

  findByIdWithRefresh(id: string) {
    return this.userModel.findById(id).select("+refreshTokenHash").exec();
  }

  async setRefreshTokenHash(id: string, hash: string | null): Promise<void> {
    await this.userModel
      .updateOne({ _id: id }, { refreshTokenHash: hash })
      .exec();
  }

  async setSocketEnabled(id: string, enabled: boolean): Promise<void> {
    const res = await this.userModel
      .updateOne({ _id: id }, { socketEnabled: enabled })
      .exec();
    if (res.matchedCount === 0) {
      throw new NotFoundException("User not found");
    }
  }

  // TODO (commit 8): used by AdminService for create/remove client
}
