import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { User, UserDocument } from "./schemas/user.schema";
import { Role } from "../../common/enums/role.enum";
import {
  PaginatedResult,
  PaginationDto,
} from "../../common/dto/pagination.dto";

export interface PublicUser {
  id: string;
  email: string;
  role: Role;
  socketEnabled: boolean;
}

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

  findByEmail(email: string) {
    return this.userModel.findOne({ email: this.normalizeEmail(email) }).exec();
  }

  findByEmailWithSecret(email: string) {
    return this.userModel
      .findOne({ email: this.normalizeEmail(email) })
      .select("+passwordHash")
      .exec();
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

  async findClientByIdOrThrow(id: string): Promise<UserDocument> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException("Client not found");
    }
    if (user.role !== Role.Client) {
      throw new ForbiddenException("Only client users can be managed here");
    }
    return user;
  }

  async setClientSocketEnabled(
    id: string,
    enabled: boolean,
  ): Promise<UserDocument> {
    const user = await this.findClientByIdOrThrow(id);
    user.socketEnabled = enabled;
    return user.save();
  }

  async paginateClients(
    dto: PaginationDto = new PaginationDto(),
  ): Promise<PaginatedResult<PublicUser>> {
    const page = dto.page ?? 1;
    const count = dto.count ?? 10;
    const skip = (page - 1) * count;
    const filter = { role: Role.Client };

    const [users, total] = await Promise.all([
      this.userModel
        .find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(count)
        .exec(),
      this.userModel.countDocuments(filter).exec(),
    ]);

    return {
      data: users.map((user) => this.toPublicUser(user)),
      total,
      page,
      count,
      lastPage: Math.ceil(total / count),
    };
  }

  async deleteById(id: string): Promise<boolean> {
    const user = await this.userModel.findByIdAndDelete(id).exec();
    return Boolean(user);
  }

  toPublicUser(user: UserDocument): PublicUser {
    return {
      id: String(user._id),
      email: user.email,
      role: user.role,
      socketEnabled: user.socketEnabled,
    };
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }
}
