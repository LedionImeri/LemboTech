import "server-only";
import { hash, verify } from "@node-rs/argon2";

// The library's defaults: Argon2id, 19 MiB of memory, 2 passes.
export const hashPassword = (password: string) => hash(password);

let decoy: Promise<string> | undefined;

/**
 * Without a stored hash (unknown email) a decoy is checked, so the response takes
 * equally long and does not reveal which emails are registered.
 */
export async function verifyPassword(
  storedHash: string | null | undefined,
  password: string,
) {
  if (storedHash) return verify(storedHash, password);
  await verify(await (decoy ??= hash("decoy")), password);
  return false;
}
