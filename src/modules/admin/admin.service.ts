import { ConflictException, Injectable } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import * as bcrypt from "bcryptjs";
import {
  USER_DISCONNECT_EVENT,
  UserDisconnectEvent,
} from "../../events/user.event";
import {
  PaginatedResult,
  PaginationDto,
} from "../../common/dto/pagination.dto";
import { Role } from "../../common/enums/role.enum";
import { UsersService } from "../users/users.service";
import { AdminClientResponseDto } from "./dto/admin-client-response.dto";
import { CreateClientDto } from "./dto/create-client.dto";

@Injectable()
export class AdminService {
  constructor(
    private readonly users: UsersService,
    private readonly events: EventEmitter2,
  ) {}

  async createClient(dto: CreateClientDto): Promise<AdminClientResponseDto> {
    const existing = await this.users.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException("Email already in use");
    }

    try {
      const user = await this.users.create({
        email: dto.email,
        passwordHash: await bcrypt.hash(dto.password, 10),
        role: Role.Client,
      });
      return this.users.toPublicUser(user);
    } catch (err) {
      if (this.isDuplicateKeyError(err)) {
        throw new ConflictException("Email already in use");
      }
      throw err;
    }
  }

  listClients(
    dto: PaginationDto = new PaginationDto(),
  ): Promise<PaginatedResult<AdminClientResponseDto>> {
    return this.users.paginateClients(dto);
  }

  async disableSocket(id: string): Promise<{ success: true }> {
    await this.users.setClientSocketEnabled(id, false);
    this.emitDisconnect(id);
    return { success: true };
  }

  async enableSocket(id: string): Promise<{ success: true }> {
    await this.users.setClientSocketEnabled(id, true);
    return { success: true };
  }

  async removeClient(id: string): Promise<{ success: true }> {
    await this.users.findClientByIdOrThrow(id);
    this.emitDisconnect(id);
    await this.users.deleteById(id);
    return { success: true };
  }

  private emitDisconnect(userId: string): void {
    const payload: UserDisconnectEvent = { userId };
    this.events.emit(USER_DISCONNECT_EVENT, payload);
  }

  private isDuplicateKeyError(err: unknown): boolean {
    return (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      err.code === 11000
    );
  }
}
