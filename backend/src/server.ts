import "reflect-metadata";
import app from "./app";
import { env } from "./config/env";
import { AppDataSource } from "./database/data-source";

async function bootstrap() {
  try {
    await AppDataSource.initialize();
    console.log("Conectado ao banco de dados.");

    app.listen(env.port, () => {
      console.log(`Servidor rodando em http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error("Erro ao conectar ao banco de dados:", error);
    process.exit(1);
  }
}

bootstrap();