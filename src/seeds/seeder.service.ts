import { Injectable, Logger, OnApplicationBootstrap } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as bcrypt from "bcryptjs";
import { UsersService } from "../modules/users/users.service";
import { Role } from "../common/enums/role.enum";

@Injectable()
export class SeederService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeederService.name);

  constructor(
    private readonly users: UsersService,
    private readonly config: ConfigService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.seedAdmin();
  }

  /** Idempotent: only creates the default admin if it does not exist yet. */
  async seedAdmin(): Promise<void> {
    const email = this.config.getOrThrow<string>("admin.email");
    const existing = await this.users.findByEmailWithSecret(email);
    if (existing) {
      this.logger.log(`Default admin already present: ${email}`);
      return;
    }
    const passwordHash = await bcrypt.hash(
      this.config.getOrThrow<string>("admin.password"),
      10,
    );
    await this.users.create({ email, passwordHash, role: Role.Admin });
    this.logger.log(`Default admin created: ${email}`);
  }
}
