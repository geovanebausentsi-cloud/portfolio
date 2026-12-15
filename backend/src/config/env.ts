function required(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`A variável ${name} é obrigatória e não foi definida.`);
  }

  return value;
}

function toNumber(name: string, value: string): number {
  const parsed = Number(value);

  if (Number.isNaN(parsed)) {
    throw new Error(`A variável ${name} precisa ser um número.`);
  }

  return parsed;
}

export const env = {
  port: toNumber("PORT", process.env.PORT ?? "3000"),
  db: {
    host: required("DB_HOST"),
    port: toNumber("DB_PORT", required("DB_PORT")),
    user: required("DB_USER"),
    password: required("DB_PASSWORD"),
    name: required("DB_NAME"),
  },
};