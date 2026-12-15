const port = Number(process.env.PORT ?? 3000);

if (Number.isNaN(port)) {
  throw new Error("A variável PORT precisa ser um número.");
}

export const env = {
  port,
};

