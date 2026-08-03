import { derivePasswordHash } from "./crypto.ts";

const password = process.argv[2];

if (!password) {
  console.error('Usage: node --experimental-strip-types lib/auth/generate-hash.ts "your password"');
  process.exitCode = 1;
} else {
  const iterations = 210_000;
  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const salt = Array.from(saltBytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  const hash = await derivePasswordHash(password, salt, iterations);

  console.log(`pbkdf2$${iterations}$${salt}$${hash}`);
}
