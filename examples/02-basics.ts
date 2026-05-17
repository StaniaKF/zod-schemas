// ============================================================
// File: examples/02-basics.ts
// Source: https://zod.dev/basics
// Description: Zod basics — schema definition, parsing with
//   .parse() and .safeParse(), and type inference with z.infer,
//   z.input, and z.output.
// ============================================================

import { z } from "zod";

console.log("=== Zod Basics ===\n");

// --- 1. Defining an Object Schema with z.object ---
// z.object() creates a schema for an object with specific fields.
// Each field has its own schema that validates the corresponding value.
// Expected output: the schema object logged (shows it's defined)

const userSchema = z.object({
  name: z.string(),
  age: z.number(),
});

console.log("User schema defined with fields: name (string), age (number)\n");

// --- 2. .parse() with Valid Data ---
// .parse() validates the input against the schema and returns the
// typed result. If the data matches, you get back the parsed value.
// Expected output: "Parsed user: { name: 'Alice', age: 30 }"

const validUser = userSchema.parse({ name: "Alice", age: 30 });
console.log("Parsed user:", validUser);

// --- 3. .parse() with Invalid Data (try/catch) ---
// When .parse() receives invalid data, it throws a ZodError.
// We wrap it in try/catch to handle the error gracefully.
// Expected output: ZodError details showing validation failures

console.log("\nAttempting to parse invalid data with .parse():");
try {
  userSchema.parse({ name: 123, age: "not a number" });
} catch (error: unknown) {
  if (error instanceof z.ZodError) {
    console.log("ZodError caught! Issues:");
    for (const issue of error.issues) {
      console.log(`  - Path: [${issue.path}], Message: ${issue.message}`);
    }
  }
}

// --- 4. .safeParse() with Valid Data ---
// .safeParse() never throws. Instead it returns a result object.
// On success: { success: true, data: <parsed value> }
// Expected output: "Safe parse success: true, data: { name: 'Bob', age: 25 }"

console.log("\nUsing .safeParse() with valid data:");
const successResult = userSchema.safeParse({ name: "Bob", age: 25 });
if (successResult.success) {
  console.log("Safe parse success:", successResult.success);
  console.log("Parsed data:", successResult.data);
}

// --- 5. .safeParse() with Invalid Data ---
// On failure: { success: false, error: <ZodError> }
// This lets you handle errors without try/catch.
// Expected output: "Safe parse success: false" followed by error issues

console.log("\nUsing .safeParse() with invalid data:");
const failureResult = userSchema.safeParse({ name: null, age: "oops" });
if (!failureResult.success) {
  console.log("Safe parse success:", failureResult.success);
  console.log("Error issues:");
  for (const issue of failureResult.error.issues) {
    console.log(`  - Path: [${issue.path}], Message: ${issue.message}`);
  }
}

// --- 6. Type Inference: z.infer, z.input, and z.output ---
// Zod can infer TypeScript types from schemas so you don't need
// to define types separately.
//
// - z.infer<typeof schema> — the output type (same as z.output)
// - z.input<typeof schema> — the input type (before transforms)
// - z.output<typeof schema> — the output type (after transforms)
//
// For schemas without transforms, input and output are the same.
// Expected output: demonstrates that inferred types work at runtime

console.log("\nType inference with z.infer, z.input, z.output:");

// z.infer extracts the output type
type User = z.infer<typeof userSchema>;

// z.input extracts the input type (what you pass to .parse())
type UserInput = z.input<typeof userSchema>;

// z.output extracts the output type (what .parse() returns)
type UserOutput = z.output<typeof userSchema>;

// All three are equivalent for this schema (no transforms):
// type User = { name: string; age: number }
// type UserInput = { name: string; age: number }
// type UserOutput = { name: string; age: number }

const typedUser: User = { name: "Charlie", age: 28 };
console.log("Typed user (z.infer):", typedUser);

// Demonstrating with a transform to show input vs output difference
const stringToNumber = z.string().transform((val: string) => val.length);

type StringToNumberInput = z.input<typeof stringToNumber>; // string
type StringToNumberOutput = z.output<typeof stringToNumber>; // number

const transformed = stringToNumber.parse("hello");
console.log("Transform input type: string, output type: number");
console.log("Parsed 'hello' through transform, result:", transformed);
console.log("(input was a string, output is a number — the string's length)");

// --- 7. Async Parsing with .parseAsync() ---
// For schemas with async refinements or transforms, use .parseAsync()
// instead of .parse(). It returns a promise.
// Expected output: the parsed string "hello"

const asyncSchema = z.string().refine(async (val) => {
  // Simulate async validation
  return val.length > 0;
}, "String must not be empty");

const asyncResult = await asyncSchema.parseAsync("hello");
console.log("\nparseAsync result:", asyncResult);

// --- 8. Async Safe Parsing with .safeParseAsync() ---
// The async equivalent of .safeParse() — returns a promise of the result object.
// Expected output: success for "world", failure for ""

const safeAsyncResult = await asyncSchema.safeParseAsync("world");
console.log("safeParseAsync success:", safeAsyncResult);

const safeAsyncFail = await asyncSchema.safeParseAsync("");
console.log("safeParseAsync failure:", safeAsyncFail);
