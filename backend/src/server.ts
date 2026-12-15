import "reflect-metadata";
import { createApp } from "./app";
import { env } from "./config/env";
import { AppDataSource } from "./database/data-source";
import { Project } from "./entities/Project";
import { TypeOrmProjectRepository } from "./modules/projects/project.repository";
import { ProjectService } from "./modules/projects/project.service";

async function bootstrap() {
  try {
    await AppDataSource.initialize();
    console.log("Conectado ao banco de dados.");

    const projectRepository = new TypeOrmProjectRepository(
      AppDataSource.getRepository(Project),
    );
    const projectService = new ProjectService(projectRepository);
    const app = createApp({ projectService });

    app.listen(env.port, () => {
      console.log(`Servidor rodando em http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error("Erro ao conectar ao banco de dados:", error);
    process.exit(1);
  }
}

bootstrap();