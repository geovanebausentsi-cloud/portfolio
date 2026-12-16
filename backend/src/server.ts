import "reflect-metadata";
import { createApp } from "./app";
import { env } from "./config/env";
import { AppDataSource } from "./database/data-source";
import { Project } from "./entities/Project";
import { Session } from "./entities/Session";
import { User } from "./entities/User";
import {
  TypeOrmSessionRepository,
  TypeOrmUserRepository,
} from "./modules/auth/auth.repository";
import { AuthService } from "./modules/auth/auth.service";
import { TypeOrmProjectRepository } from "./modules/projects/project.repository";
import { ProjectService } from "./modules/projects/project.service";

async function bootstrap() {
  try {
    await AppDataSource.initialize();
    console.log("Conectado ao banco de dados.");

    const projectService = new ProjectService(
      new TypeOrmProjectRepository(AppDataSource.getRepository(Project)),
    );
    const authService = new AuthService(
      new TypeOrmUserRepository(AppDataSource.getRepository(User)),
      new TypeOrmSessionRepository(AppDataSource.getRepository(Session)),
    );
    const app = createApp({
      projectService,
      authService,
      corsOrigins: env.corsOrigins,
    });

    app.listen(env.port, () => {
      console.log(`Servidor rodando em http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error("Erro ao conectar ao banco de dados:", error);
    process.exit(1);
  }
}

bootstrap();