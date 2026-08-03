export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

const encoder = new TextEncoder();

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function constantTimeEqual(left: string, right: string) {
  if (left.length !== right.length) return false;

  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

function getRequiredEnvironmentValue(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  if (name === "SESSION_SECRET" && value.length < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 characters");
  }
  return value;
}

export async function derivePasswordHash(
  password: string,
  salt: string,
  iterations: number,
) {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: encoder.encode(salt),
      iterations,
    },
    keyMaterial,
    256,
  );
  return bytesToHex(new Uint8Array(bits));
}

export async function isValidPassword(password: string) {
  const encodedHash = getRequiredEnvironmentValue("SHARED_PASSWORD_HASH");
  const [algorithm, iterationsText, salt, expectedHash, extraPart] = encodedHash.split("$");
  const iterations = Number(iterationsText);

  if (
    extraPart ||
    algorithm !== "pbkdf2" ||
    !Number.isInteger(iterations) ||
    iterations < 100_000 ||
    !salt ||
    !/^[a-f\d]{64}$/i.test(expectedHash ?? "")
  ) {
    throw new Error("SHARED_PASSWORD_HASH is not a supported PBKDF2 password hash");
  }

  return constantTimeEqual(
    await derivePasswordHash(password, salt, iterations),
    expectedHash.toLowerCase(),
  );
}

async function sign(value: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getRequiredEnvironmentValue("SESSION_SECRET")),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return bytesToHex(new Uint8Array(signature));
}

export async function createSessionToken(now = Date.now()) {
  const payload = String(now + SESSION_MAX_AGE_SECONDS * 1_000);
  return `${payload}.${await sign(payload)}`;
}

export async function verifySessionToken(token: string | undefined, now = Date.now()) {
  if (!token) return false;
  const [payload, suppliedSignature, extraPart] = token.split(".");
  const expiresAt = Number(payload);
  if (extraPart || !payload || !suppliedSignature || !Number.isFinite(expiresAt)) return false;
  if (expiresAt <= now) return false;
  return constantTimeEqual(suppliedSignature, await sign(payload));
}

export function safeReturnPath(value: FormDataEntryValue | string | null) {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//")
    ? value
    : "/";
}
