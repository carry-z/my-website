import { initializeCredentialStore } from "../lib/lab-credential-store.server.mjs";

// A branch preview must never bootstrap an administrator in a linked store.
if (process.env.VERCEL_ENV !== "preview") {
  await initializeCredentialStore();
  console.log("Administrator credential storage ready (no credentials printed).");
}
