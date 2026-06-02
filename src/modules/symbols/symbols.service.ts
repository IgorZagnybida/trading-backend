import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { SymbolEntity, SymbolDocument } from "./schemas/symbol.schema";

@Injectable()
export class SymbolsService {
  constructor(
    @InjectModel(SymbolEntity.name)
    private readonly model: Model<SymbolDocument>,
  ) {}

  // TODO (commit 7): create / findOne / update / remove
  // TODO (commit 7): paginate({ page, count }) -> { data, total, page, count, lastPage }
  // TODO (commit 9): findPublic() for the Client module
  // On create -> call BinanceProvider.subscribe(providerSymbol)  (commit 12)
  // On remove -> call BinanceProvider.unsubscribe(providerSymbol) (commit 12)
}
