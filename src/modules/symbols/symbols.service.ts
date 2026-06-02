import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { ClientSymbolResponseDto } from "./dto/client-symbol-response.dto";
import { CreateSymbolDto } from "./dto/create-symbol.dto";
import { PaginatedResult, PaginationDto } from "./dto/pagination.dto";
import { SymbolResponseDto } from "./dto/symbol-response.dto";
import { UpdateSymbolDto } from "./dto/update-symbol.dto";
import { SymbolEntity, SymbolDocument } from "./schemas/symbol.schema";
import { BinanceProviderService } from "../binance-provider/binance-provider.service";

@Injectable()
export class SymbolsService {
  constructor(
    @InjectModel(SymbolEntity.name)
    private readonly model: Model<SymbolDocument>,
    private readonly binanceProvider: BinanceProviderService,
  ) {}

  async create(dto: CreateSymbolDto): Promise<SymbolResponseDto> {
    try {
      const symbol = await this.model.create(this.normalizeCreateData(dto));
      this.binanceProvider.subscribe({
        name: symbol.name,
        providerSymbol: symbol.providerSymbol,
      });
      return this.toResponse(symbol);
    } catch (err) {
      if (this.isDuplicateKeyError(err)) {
        throw new ConflictException("Symbol already exists");
      }
      throw err;
    }
  }

  async findOne(id: string): Promise<SymbolResponseDto> {
    return this.toResponse(await this.findByIdOrThrow(id));
  }

  async update(id: string, dto: UpdateSymbolDto): Promise<SymbolResponseDto> {
    const update = this.normalizeUpdateData(dto);
    if (Object.keys(update).length === 0) {
      return this.findOne(id);
    }
    const previous = await this.findByIdOrThrow(id);

    try {
      const symbol = await this.model
        .findByIdAndUpdate(
          id,
          { $set: update },
          { new: true, runValidators: true },
        )
        .exec();
      if (!symbol) {
        throw new NotFoundException("Symbol not found");
      }
      this.binanceProvider.updateSubscription(
        {
          name: previous.name,
          providerSymbol: previous.providerSymbol,
        },
        {
          name: symbol.name,
          providerSymbol: symbol.providerSymbol,
        },
      );
      return this.toResponse(symbol);
    } catch (err) {
      if (this.isDuplicateKeyError(err)) {
        throw new ConflictException("Symbol already exists");
      }
      throw err;
    }
  }

  async remove(id: string): Promise<{ success: true }> {
    const symbol = await this.findByIdOrThrow(id);
    await this.model.deleteOne({ _id: id }).exec();
    this.binanceProvider.unsubscribe(symbol.providerSymbol);
    return { success: true };
  }

  async paginate(
    dto: PaginationDto = new PaginationDto(),
  ): Promise<PaginatedResult<SymbolResponseDto>> {
    const page = dto.page ?? 1;
    const count = dto.count ?? 10;
    const skip = (page - 1) * count;

    const [symbols, total] = await Promise.all([
      this.model
        .find()
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(count)
        .exec(),
      this.model.countDocuments().exec(),
    ]);

    return {
      data: symbols.map((symbol) => this.toResponse(symbol)),
      total,
      page,
      count,
      lastPage: Math.ceil(total / count),
    };
  }

  async findPublic(): Promise<ClientSymbolResponseDto[]> {
    const symbols = await this.model
      .find({ public: true })
      .sort({ name: 1, _id: 1 })
      .exec();
    return symbols.map((symbol) => this.toClientResponse(symbol));
  }

  async findPublicByName(
    name: string,
  ): Promise<ClientSymbolResponseDto | null> {
    const symbol = await this.model
      .findOne({ name: this.normalizeName(name), public: true })
      .exec();
    return symbol ? this.toClientResponse(symbol) : null;
  }

  // On create -> call BinanceProvider.subscribe(providerSymbol)  (commit 12)
  // On remove -> call BinanceProvider.unsubscribe(providerSymbol) (commit 12)

  private async findByIdOrThrow(id: string): Promise<SymbolDocument> {
    const symbol = await this.model.findById(id).exec();
    if (!symbol) {
      throw new NotFoundException("Symbol not found");
    }
    return symbol;
  }

  private normalizeCreateData(dto: CreateSymbolDto): CreateSymbolDto {
    return {
      name: this.normalizeName(dto.name),
      providerSymbol: this.normalizeProviderSymbol(dto.providerSymbol),
      public: dto.public,
      price: dto.price,
    };
  }

  private normalizeUpdateData(dto: UpdateSymbolDto): Partial<CreateSymbolDto> {
    const update: Partial<CreateSymbolDto> = {};

    if (dto.name !== undefined) {
      update.name = this.normalizeName(dto.name);
    }
    if (dto.providerSymbol !== undefined) {
      update.providerSymbol = this.normalizeProviderSymbol(dto.providerSymbol);
    }
    if (dto.public !== undefined) {
      update.public = dto.public;
    }
    if (dto.price !== undefined) {
      update.price = dto.price;
    }

    return update;
  }

  private normalizeName(name: string): string {
    return name.trim();
  }

  private normalizeProviderSymbol(providerSymbol: string): string {
    return providerSymbol.trim().toUpperCase();
  }

  private toResponse(symbol: SymbolDocument): SymbolResponseDto {
    return {
      id: String(symbol._id),
      name: symbol.name,
      public: symbol.public,
      price: symbol.price,
      providerSymbol: symbol.providerSymbol,
    };
  }

  private toClientResponse(symbol: SymbolDocument): ClientSymbolResponseDto {
    return {
      id: String(symbol._id),
      name: symbol.name,
      price: symbol.price,
    };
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
