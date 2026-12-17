import "server-only";

function required(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`A variável ${name} é obrigatória e não foi definida.`);
  }

  return value;
}

export const env = {
  apiUrl: required("API_URL"),
};