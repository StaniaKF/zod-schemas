// ============================================================
// File: examples/05-error-formatting.ts
// Source: https://zod.dev/error-formatting
// Description: Formatting Zod validation errors - ZodError
//   .issues array structure, z.treeifyError() for nested error
//   objects, z.prettifyError() for human-readable strings, and
//   z.flattenError() for shallow formErrors/fieldErrors objects.
// ============================================================

import { z } from "zod";

console.log("=== Zod Error Formatting ===\n");

// --- Base Schema (from documentation) ---
// We use z.strictObject which rejects unrecognized keys.
// This schema expects { username: string, favoriteNumbers: number[] }
// and will reject any extra keys not defined in the schema.

const UserSchema = z.strictObject({
  username: z.string(),
  favoriteNumbers: z.array(z.number()),
});

// Parse invalid data that triggers multiple errors:
// - username is a number (should be string)
// - favoriteNumbers contains a string at index 1 (should be number)
// - extra key "unknownKey" triggers strict mode error
const invalidData = {
  username: 42,
  favoriteNumbers: [1, "not a number", 3],
  unknownKey: "this should not be here",
};

const result = UserSchema.safeParse(invalidData);

// --- 1. ZodError .issues Array Structure ---
// When validation fails, safeParse returns { success: false, error: ZodError }.
// The ZodError object has an .issues array where each issue contains:
//   - code: the error code (e.g., "invalid_type", "unrecognized_keys")
//   - path: array of keys/indices leading to the invalid value
//   - message: human-readable error message
//   - expected: what type/value was expected (for type errors)
// Expected output: array of issue objects with code, path, message fields

if (!result.success) {
  console.log("1. ZodError .issues array:");
  console.log("   Number of issues:", result.error.issues.length);
  console.log("");

  for (const issue of result.error.issues) {
    console.log("   Issue:");
    console.log("     code:", issue.code);
    console.log("     path:", issue.path);
    console.log("     message:", issue.message);
    if ("expected" in issue) {
      console.log("     expected:", issue.expected);
    }
    console.log("");
  }
}

// --- 2. z.treeifyError() — Nested Object Error Structure ---
// z.treeifyError() converts a ZodError into a nested object structure
// that mirrors the shape of the schema. Each node in the tree has an
// _errors array for errors at that level, and nested keys for deeper errors.
// This is useful for mapping errors to form fields in nested forms.
// Expected output: tree object with _errors at root and nested field errors

if (!result.success) {
  console.log("2. z.treeifyError() — nested error tree:");
  const tree = z.treeifyError(result.error);
  console.log(JSON.stringify(tree, null, 2));
  console.log("");
}

// --- 3. z.prettifyError() — Human-Readable String ---
// z.prettifyError() produces a formatted, human-readable string
// representation of all validation errors. This is ideal for
// logging or displaying errors in CLI tools.
// Expected output: multi-line string with formatted error details

if (!result.success) {
  console.log("3. z.prettifyError() — human-readable output:");
  const pretty = z.prettifyError(result.error);
  console.log(pretty);
  console.log("");
}

// --- 4. z.flattenError() — Shallow formErrors/fieldErrors ---
// z.flattenError() produces a flat object with two properties:
//   - formErrors: array of error messages at the root level (not tied to a field)
//   - fieldErrors: object mapping field names to arrays of error messages
// This is the simplest format for basic form validation display.
// Expected output: { formErrors: [...], fieldErrors: { username: [...], ... } }

if (!result.success) {
  console.log("4. z.flattenError() — shallow error object:");
  const flat = z.flattenError(result.error);
  console.log("   formErrors:", flat.formErrors);
  console.log("   fieldErrors:", flat.fieldErrors);
  console.log("");
}

// --- 5. Comparing All Three Formats ---
// Let's use a simpler example to clearly see the difference between formats.
// A schema with just a string field, parsed with a number value.

console.log("5. Comparison of all formats (simple example):");
console.log("");

const SimpleSchema = z.strictObject({
  name: z.string(),
  age: z.number(),
});

const simpleResult = SimpleSchema.safeParse({
  name: 123,
  age: "not a number",
  extra: true,
});

if (!simpleResult.success) {
  console.log("   a) .issues array (raw):");
  for (const issue of simpleResult.error.issues) {
    console.log("      -", issue.path.join(".") || "(root)", ":", issue.message);
  }
  console.log("");

  console.log("   b) treeifyError:");
  console.log("     ", JSON.stringify(z.treeifyError(simpleResult.error)));
  console.log("");

  console.log("   c) prettifyError:");
  console.log(z.prettifyError(simpleResult.error));
  console.log("");

  console.log("   d) flattenError:");
  const flat = z.flattenError(simpleResult.error);
  console.log("      formErrors:", flat.formErrors);
  console.log("      fieldErrors:", flat.fieldErrors);
}
