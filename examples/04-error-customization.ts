// ============================================================
// File: examples/04-error-customization.ts
// Source: https://zod.dev/error-customization
// Description: Customizing Zod validation errors - inline error
//   messages, error maps, per-parse customization, global error
//   config, and error precedence rules.
// ============================================================

import { z } from "zod";

console.log("=== Zod Error Customization ===\n");

// --- 1. The Error Param (Inline Custom Error Messages) ---
// Virtually every Zod API accepts an optional error message.
// You can pass a string directly or use the { error: "..." } form.
// This custom error shows up as the message property of any
// validation issues originating from that schema.
// Expected output: safeParse fails with custom message "Must be a string!"

const stringSchema = z.string({ error: "Must be a string!" });

const result1a = stringSchema.safeParse(42);
if (!result1a.success) {
  console.log("1a. Inline error param (object form):");
  console.log("    Message:", result1a.error.issues[0].message);
}

// You can also pass the error message as a direct string argument
// to constraint methods like .min():
const minSchema = z.string().min(5, "Too short! Need at least 5 chars.");

const result1b = minSchema.safeParse("hi");
if (!result1b.success) {
  console.log("\n1b. Inline error on .min() constraint:");
  console.log("    Message:", result1b.error.issues[0].message);
}

// --- 2. Error Maps (Functions Receiving Issue Context) ---
// The error param can also be a function (an "error map").
// It receives an issue context object (iss) with details about
// the validation failure, letting you build dynamic messages.
// Expected output: different messages for undefined vs wrong type

const requiredString = z.string({
  error: (iss) =>
    iss.input === undefined ? "Field is required." : "Must be a string.",
});

const result2a = requiredString.safeParse(undefined);
if (!result2a.success) {
  console.log("\n2a. Error map - undefined input:");
  console.log("    Message:", result2a.error.issues[0].message);
}

const result2b = requiredString.safeParse(123);
if (!result2b.success) {
  console.log("\n2b. Error map - wrong type input:");
  console.log("    Message:", result2b.error.issues[0].message);
}

// Error maps on constraints can access constraint-specific properties:
const passwordSchema = z.string().min(8, {
  error: (iss) => {
    return "Password must have " + iss.minimum + " characters or more.";
  },
});

const result2c = passwordSchema.safeParse("short");
if (!result2c.success) {
  console.log("\n2c. Error map with constraint context (.min):");
  console.log("    Message:", result2c.error.issues[0].message);
}

// --- 3. Per-Parse Error Customization ---
// You can pass an error map to .parse() or .safeParse() to customize
// errors on a per-parse basis. This has lower precedence than any
// schema-level custom messages.
// Expected output: per-parse error map message for a plain schema

const plainString = z.string();

const result3a = plainString.safeParse(42, {
  error: () => "Per-parse custom error: expected a string",
});
if (!result3a.success) {
  console.log("\n3a. Per-parse error map (no schema-level error):");
  console.log("    Message:", result3a.error.issues[0].message);
}

// When schema-level error exists, it takes priority over per-parse:
const schemaWithError = z.string({ error: "Schema-level wins!" });

const result3b = schemaWithError.safeParse(42, {
  error: () => "Per-parse loses to schema-level",
});
if (!result3b.success) {
  console.log("\n3b. Schema-level vs per-parse (schema wins):");
  console.log("    Message:", result3b.error.issues[0].message);
}

// --- 4. Global Error Customization ---
// Use z.config() to set a global error map via the customError setting.
// Global errors have lower precedence than schema-level or per-parse errors.
// Expected output: global error map message for a schema with no other customization

z.config({
  customError: (iss) => {
    if (iss.code === "invalid_type") {
      return "[Global] Invalid type: expected " + iss.expected;
    }
    return undefined;
  },
});

const globalTestSchema = z.number();

const result4 = globalTestSchema.safeParse("not a number");
if (!result4.success) {
  console.log("\n4. Global error map (z.config customError):");
  console.log("    Message:", result4.error.issues[0].message);
}

// --- 5. Error Precedence ---
// From highest to lowest priority:
//   1. Schema-level error - hard-coded into the schema definition
//   2. Per-parse error - passed into .parse() or .safeParse()
//   3. Global error map - set via z.config({ customError: ... })
//   4. Locale error map - set via z.config(z.locales.en())
//
// Demonstrating all levels competing:
// Expected output: schema-level message wins over per-parse and global

console.log("\n5. Error Precedence Demonstration:");
console.log("   Priority: schema-level > per-parse > global > locale\n");

// Schema with NO custom error - global map applies
const noCustom = z.boolean();
const res5a = noCustom.safeParse("hello");
if (!res5a.success) {
  console.log("   5a. No schema error, no per-parse -> global applies:");
  console.log("       Message:", res5a.error.issues[0].message);
}

// Schema with NO custom error + per-parse error - per-parse wins over global
const res5b = noCustom.safeParse("hello", {
  error: () => "[Per-parse] Custom error message",
});
if (!res5b.success) {
  console.log("\n   5b. No schema error + per-parse -> per-parse wins:");
  console.log("       Message:", res5b.error.issues[0].message);
}

// Schema WITH custom error + per-parse + global - schema-level wins
const withSchemaError = z.boolean({ error: "[Schema-level] Must be boolean!" });
const res5c = withSchemaError.safeParse("hello", {
  error: () => "[Per-parse] This will not show",
});
if (!res5c.success) {
  console.log("\n   5c. Schema-level + per-parse + global -> schema wins:");
  console.log("       Message:", res5c.error.issues[0].message);
}

// Reset global config to avoid affecting other examples
z.config({
  customError: undefined,
});

console.log("\n(Global error config reset to default)");

// --- 6. reportInput Flag ---
// By default, Zod doesn't include input data in issues (to prevent
// logging sensitive data). Use reportInput: true to include it.
// Expected output: issue object with an 'input' field

console.log("\n6. reportInput flag:");
const reportResult = z.string().safeParse(12, { reportInput: true });
if (!reportResult.success) {
  console.log("   Issue with reportInput:", reportResult.error.issues[0]);
}

// --- 7. Internationalization ---
// Zod provides built-in locales for error messages.
// The 'en' locale is loaded by default in the 'zod' package.
// To use a different locale:
//   import { fr } from "zod/locales";
//   z.config(fr());
// Or use z.locales for convenience:
//   z.config(z.locales.fr());
//
// Available locales: ar, az, be, bg, ca, cs, da, de, en, eo, es, fa, fi,
// fr, frCA, he, hu, hy, id, is, it, ja, ka, km, ko, lt, mk, ms, nl, no,
// ota, ps, pl, pt, ro, ru, sl, sv, ta, th, tr, uk, ur, uz, vi, zhCN, zhTW, yo

console.log("\n7. Internationalization:");
console.log("   Current locale: en (default)");
console.log("   To change: z.config(z.locales.fr()) for French errors");
