import { argon2, randomBytes, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const argon2Async = promisify(argon2);

const ALGORITHM = "argon2id";
const SALT_BYTES = 16;
const PARAMS = {
  memory: 19456,
  passes: 2,
  parallelism: 1,
  tagLength: 32,
};

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_BYTES);
  const hash = await argon2Async(ALGORITHM, {
    message: password,
    nonce: salt,
    ...PARAMS,
  });

  return [
    ALGORITHM,
    PARAMS.memory,
    PARAMS.passes,
    PARAMS.parallelism,
    salt.toString("base64"),
    hash.toString("base64"),
  ].join("$");
}

export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const [algorithm, memory, passes, parallelism, salt, hash] =
    storedHash.split("$");

  if (
    algorithm !== ALGORITHM ||
    !memory ||
    !passes ||
    !parallelism ||
    !salt ||
    !hash
  ) {
    return false;
  }

  const expected = Buffer.from(hash, "base64");
  const actual = await argon2Async(ALGORITHM, {
    message: password,
    nonce: Buffer.from(salt, "base64"),
    memory: Number(memory),
    passes: Number(passes),
    parallelism: Number(parallelism),
    tagLength: expected.length,
  });

  return timingSafeEqual(actual, expected);
}