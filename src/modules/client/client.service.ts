import { Injectable } from "@nestjs/common";
import { ClientSymbolResponseDto } from "../symbols/dto/client-symbol-response.dto";
import { SymbolsService } from "../symbols/symbols.service";
import { PublicUser, UsersService } from "../users/users.service";

@Injectable()
export class ClientService {
  constructor(
    private readonly users: UsersService,
    private readonly symbols: SymbolsService,
  ) {}

  async getMe(userId: string): Promise<PublicUser> {
    return this.users.toPublicUser(
      await this.users.findClientByIdOrThrow(userId),
    );
  }

  getAvailableSymbols(): Promise<ClientSymbolResponseDto[]> {
    return this.symbols.findPublic();
  }

  findAvailableSymbolByName(
    name: string,
  ): Promise<ClientSymbolResponseDto | null> {
    return this.symbols.findPublicByName(name);
  }
}
