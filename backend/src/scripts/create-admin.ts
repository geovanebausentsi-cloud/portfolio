import "reflect-metadata";
import { stdin as input, stdout as output } from "node:process";
import { createInterface } from "node:readline/promises";
import { z } from "zod";
import { AppDataSource } from "../database/data-source";
import { User } from "../entities/User";
import { hashPassword } from "../shared/password";

const adminSchema = z.object({
  email: z.email().max(255),
  password: z.string().min(12).max(128),
});

async function main() {
  const rl = createInterface({ input, output });

  try {
    const email = (await rl.question("E-mail do admin: ")).trim().toLowerCase();
    const password = await rl.question("Senha (mínimo 12 caracteres): ");
    const data = adminSchema.parse({ email, password });

    await AppDataSource.initialize();
    const users = AppDataSource.getRepository(User);

    if (await users.existsBy({ email: data.email })) {
      console.error("Já existe um usuário com esse e-mail.");
      process.exitCode = 1;
      return;
    }

    const user = users.create({
      email: data.email,
      passwordHash: await hashPassword(data.password),
    });
    await users.save(user);

    console.log(`Usuário ${user.email} criado com sucesso.`);
  } finally {
    rl.close();

    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

main().catch((error) => {
  if (error instanceof z.ZodError) {
    console.error("Dados inválidos:", z.flattenError(error).fieldErrors);
  } else {
    console.error("Erro ao criar o usuário:", error);
  }

  process.exitCode = 1;
});