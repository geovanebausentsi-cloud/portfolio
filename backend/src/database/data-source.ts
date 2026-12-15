import path from "node:path";
import { DataSource } from "typeorm";
import { env } from "../config/env";
import { Project } from "../entities/Project";

export const AppDataSource = new DataSource({
  type: "mysql",
  host: env.db.host,
  port: env.db.port,
  username: env.db.user,
  password: env.db.password,
  database: env.db.name,
  synchronize: false,
  logging: false,
  entities: [Project],
  migrations: [path.join(__dirname, "migrations", "*.js")],
});