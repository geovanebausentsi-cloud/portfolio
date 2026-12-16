import { readFileSync } from "node:fs";
import path from "node:path";
import { DataSource } from "typeorm";
import { env } from "../config/env";
import { Project } from "../entities/Project";
import { Session } from "../entities/Session";
import { User } from "../entities/User";

const serverPublicKey = env.db.publicKeyPath
  ? readFileSync(env.db.publicKeyPath, "utf8")
  : undefined;

export const AppDataSource = new DataSource({
  type: "mysql",
  host: env.db.host,
  port: env.db.port,
  username: env.db.user,
  password: env.db.password,
  database: env.db.name,
  synchronize: false,
  logging: false,
  entities: [Project, User, Session],
  migrations: [path.join(__dirname, "migrations", "*.js")],
  extra: serverPublicKey ? { serverPublicKey } : {},
});