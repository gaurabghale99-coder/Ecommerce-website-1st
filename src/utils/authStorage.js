// Frontend account persistence. A server must enforce authentication in production.
export const AUTH_STORAGE_KEY = "dos.auth.v1";
const ITERATIONS = 600000;
const emailPattern = /^[^\s@]+@[^\s@]+$/;

export class AuthError extends Error {
  constructor(message, field) {
    super(message);
    this.name = "AuthError";
    this.field = field;
  }
}

const publicUser = ({ id, fullName, email, createdAt }) => ({
  id,
  fullName,
  email,
  createdAt,
});
const normalizeEmail = (email) => email.trim().toLowerCase();

function readStore() {
  let raw;
  try {
    raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
  } catch {
    throw new AuthError("Account storage is unavailable. Allow site storage in your browser and try again.");
  }
  if (raw === null) return { version: 1, users: [], sessionUserId: null };
  try {
    const store = JSON.parse(raw);
    if (
      store?.version !== 1 || !Array.isArray(store.users) ||
      !(store.sessionUserId === null || typeof store.sessionUserId === "string") ||
      !store.users.every((user) =>
        user && typeof user.id === "string" && user.id.length > 0 &&
        typeof user.fullName === "string" && user.fullName.trim().length > 0 &&
        user.fullName.length <= 100 && typeof user.email === "string" &&
        emailPattern.test(user.email) && user.email === normalizeEmail(user.email) &&
        typeof user.createdAt === "string" && Number.isFinite(Date.parse(user.createdAt)) &&
        user.password?.algorithm === "PBKDF2" && user.password.iterations === ITERATIONS &&
        /^[a-f0-9]{32}$/.test(user.password.salt) && /^[a-f0-9]{64}$/.test(user.password.hash)
      ) ||
      new Set(store.users.map(({ id }) => id)).size !== store.users.length ||
      new Set(store.users.map(({ email }) => email)).size !== store.users.length
    ) throw new Error("Invalid account data");
    return store;
  } catch {
    // Preserve damaged data instead of silently replacing registered accounts.
    throw new AuthError("Saved account data could not be read. Your browser data has not been overwritten.");
  }
}

function writeStore(store) {
  try {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(store));
  } catch {
    throw new AuthError("Your account changes could not be saved. Allow site storage and check available browser space, then try again.");
  }
}

const toHex = (bytes) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

function requireCrypto() {
  if (!globalThis.crypto?.subtle) {
    throw new AuthError("Account access requires HTTPS or localhost. Please open the secure website and try again.");
  }
  return globalThis.crypto;
}

async function passwordHash(password, salt) {
  const crypto = requireCrypto();
  const material = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const hash = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      iterations: ITERATIONS,
      salt: Uint8Array.from(salt.match(/../g), (byte) => parseInt(byte, 16)),
    },
    material,
    256,
  );
  return toHex(new Uint8Array(hash));
}

export function getAuthSnapshot() {
  try {
    const store = readStore();
    const account = store.users.find(({ id }) => id === store.sessionUserId);
    return { user: account ? publicUser(account) : null, storageError: "" };
  } catch (error) {
    return { user: null, storageError: error.message };
  }
}

export async function createAccount({ fullName, email, password, confirmPassword }) {
  fullName = fullName.trim();
  email = normalizeEmail(email);
  if (!fullName || fullName.length > 100) {
    throw new AuthError("Enter your full name (up to 100 characters).", "fullName");
  }
  if (!emailPattern.test(email) || email.length > 254) {
    throw new AuthError("Enter a valid email address.", "email");
  }
  if (password.length < 8 || password.length > 128 || !password.trim()) {
    throw new AuthError("Use 8 to 128 characters, including a character other than a space.", "password");
  }
  if (password !== confirmPassword) {
    throw new AuthError("Your passwords do not match.", "confirmPassword");
  }
  const ensureUnique = (store) => {
    if (store.users.some((user) => user.email === email)) {
      throw new AuthError("An account with this email already exists. Please sign in.", "email");
    }
  };
  ensureUnique(readStore());
  const crypto = requireCrypto();
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await passwordHash(password, salt);
  // Read again after hashing so another completed registration is preserved.
  const store = readStore();
  ensureUnique(store);
  const account = {
    id: crypto.randomUUID(),
    fullName,
    email,
    createdAt: new Date().toISOString(),
    password: { algorithm: "PBKDF2", iterations: ITERATIONS, salt, hash },
  };
  writeStore({
    ...store,
    users: [...store.users, account],
    sessionUserId: account.id,
  });
  return publicUser(account);
}

export async function signIn({ email, password }) {
  email = normalizeEmail(email);
  const account = readStore().users.find((user) => user.email === email);
  if (
    !account || password.length > 128 ||
    await passwordHash(password, account.password.salt) !== account.password.hash
  ) {
    throw new AuthError("The email or password is incorrect. Please try again.");
  }
  const store = readStore();
  const currentAccount = store.users.find(
    (user) => user.id === account.id && user.password.hash === account.password.hash,
  );
  if (!currentAccount) {
    throw new AuthError("Your saved account changed. Please try signing in again.");
  }
  writeStore({ ...store, sessionUserId: account.id });
  return publicUser(currentAccount);
}

export function signOut() {
  writeStore({ ...readStore(), sessionUserId: null });
}
