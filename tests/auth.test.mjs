import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import {
  AUTH_STORAGE_KEY, createAccount, getAuthSnapshot, signIn, signOut,
} from "../src/utils/authStorage.js";
import { authDestination } from "../src/utils/authNavigation.js";

let entries;
let storage;
const details = (overrides = {}) => ({
  fullName: "  Maya Sharma  ", email: "Maya@Example.com",
  password: "Viva password 42!", confirmPassword: "Viva password 42!", ...overrides,
});

beforeEach(() => {
  entries = new Map();
  storage = {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
  };
  globalThis.window = { localStorage: storage };
});

test("registration persists a public profile and session without a readable password", async () => {
  const user = await createAccount(details());
  assert.equal(user.fullName, "Maya Sharma");
  assert.equal(user.email, "maya@example.com");
  assert.equal("password" in user, false);
  assert.equal(entries.get(AUTH_STORAGE_KEY).includes(details().password), false);
  // A fresh read models the state restored when React mounts after a refresh.
  assert.deepEqual(getAuthSnapshot().user, user);
});

test("sign out retains the account and a later case-insensitive login restores it", async () => {
  const user = await createAccount(details());
  signOut();
  assert.equal(getAuthSnapshot().user, null);
  assert.equal(JSON.parse(entries.get(AUTH_STORAGE_KEY)).users.length, 1);
  assert.deepEqual(await signIn({ email: " MAYA@EXAMPLE.COM ", password: details().password }), user);
  assert.deepEqual(getAuthSnapshot().user, user);
});

test("wrong and unknown credentials give the same error and leave the session signed out", async () => {
  await createAccount(details());
  signOut();
  const message = "The email or password is incorrect. Please try again.";
  await assert.rejects(signIn({ email: "maya@example.com", password: "wrong password" }), { message });
  await assert.rejects(signIn({ email: "unknown@example.com", password: details().password }), { message });
  assert.equal(getAuthSnapshot().user, null);
});

test("duplicate emails are rejected without replacing the original account", async () => {
  await createAccount(details());
  const saved = entries.get(AUTH_STORAGE_KEY);
  await assert.rejects(createAccount(details({ email: " maya@EXAMPLE.COM " })), { field: "email" });
  assert.equal(entries.get(AUTH_STORAGE_KEY), saved);
});

test("invalid names, emails, passwords and confirmations cannot create an account", async () => {
  for (const [overrides, field] of [
    [{ fullName: "   " }, "fullName"],
    [{ email: "invalid" }, "email"],
    [{ password: "short", confirmPassword: "short" }, "password"],
    [{ password: "        ", confirmPassword: "        " }, "password"],
    [{ confirmPassword: "different" }, "confirmPassword"],
  ]) {
    await assert.rejects(createAccount(details(overrides)), { field });
  }
  assert.equal(entries.has(AUTH_STORAGE_KEY), false);
});

test("multiple accounts remain distinct and identical passwords have different stored hashes", async () => {
  const first = await createAccount(details());
  const second = await createAccount(details({ fullName: "Asha Rai", email: "asha@example.com" }));
  const { users } = JSON.parse(entries.get(AUTH_STORAGE_KEY));
  assert.notEqual(users[0].password.salt, users[1].password.salt);
  assert.notEqual(users[0].password.hash, users[1].password.hash);
  assert.equal(getAuthSnapshot().user.id, second.id);
  await signIn({ email: first.email, password: details().password });
  assert.equal(getAuthSnapshot().user.id, first.id);
});

test("overlapping submissions for the same email create only one account", async () => {
  const results = await Promise.allSettled([createAccount(details()), createAccount(details())]);
  assert.equal(results.filter(({ status }) => status === "fulfilled").length, 1);
  assert.equal(JSON.parse(entries.get(AUTH_STORAGE_KEY)).users.length, 1);
});

test("unreadable or malformed saved data is preserved and never silently overwritten", async () => {
  for (const raw of ["{broken", JSON.stringify({ version: 99 }), JSON.stringify({ version: 1, users: [null], sessionUserId: null })]) {
    entries.set(AUTH_STORAGE_KEY, raw);
    assert.equal(getAuthSnapshot().user, null);
    assert.match(getAuthSnapshot().storageError, /could not be read/);
    await assert.rejects(createAccount(details()), /could not be read/);
    assert.equal(entries.get(AUTH_STORAGE_KEY), raw);
  }
});

test("blocked storage and failed writes are reported without a false successful session", async () => {
  storage.getItem = () => { throw new Error("Blocked"); };
  assert.match(getAuthSnapshot().storageError, /unavailable/);
  await assert.rejects(createAccount(details()), /unavailable/);
  storage.getItem = (key) => entries.get(key) ?? null;
  storage.setItem = () => { throw new Error("Quota exceeded"); };
  await assert.rejects(createAccount(details()), /could not be saved/);
  assert.equal(getAuthSnapshot().user, null);
  assert.equal(entries.has(AUTH_STORAGE_KEY), false);
});

test("a missing session user restores a guest rather than a broken profile", async () => {
  await createAccount(details());
  const store = JSON.parse(entries.get(AUTH_STORAGE_KEY));
  entries.set(AUTH_STORAGE_KEY, JSON.stringify({ ...store, sessionUserId: "missing" }));
  assert.equal(getAuthSnapshot().user, null);
});

test("login return destinations preserve shopping routes and reject external or auth redirects", () => {
  for (const destination of ["/cart", "/checkout", "/product/6", "/?category=Laptops#products"]) {
    assert.equal(authDestination(destination), destination);
  }
  for (const destination of [undefined, "https://example.com", "//example.com", "/\\example.com", "/signin", "/signup", "/order-success", "/unknown"]) {
    assert.equal(authDestination(destination), "/myaccount");
  }
});
