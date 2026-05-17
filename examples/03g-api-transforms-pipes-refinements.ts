// ============================================================
// File: examples/03g-api-transforms-pipes-refinements.ts
// Source: https://zod.dev/api
// Description: Zod API — Transforms, Pipes & Refinements:
//   chaining schemas with pipes, standalone and method-based
//   transforms, preprocessing, and custom validation with
//   .refine(), .superRefine(), and .check().
// ============================================================

import { z } from "zod";

console.log("=== Zod API — Transforms, Pipes & Refinements ===\n");

// --- 1. Pipes ---
// .pipe() chains two schemas together: the output of the first schema
// becomes the input of the second. Useful for validate → transform → validate flows.
// Expected output: strings piped through transforms and further validation.

console.log("--- Pipes ---");

// Pipe: validate as string, then transform to length
const stringToLength = z.string().pipe(z.transform((val) => val.length));

console.log("'hello' piped to length:", stringToLength.parse("hello"));
console.log("'' piped to length:", stringToLength.parse(""));
console.log("'zod schemas' piped to length:", stringToLength.parse("zod schemas"));

// Pipe with further validation on the output
const shortString = z.string().pipe(
  z.transform((val) => val.length).pipe(z.number().max(5)),
);

console.log("'hi' (length 2, max 5):", shortString.parse("hi"));

const tooLong = shortString.safeParse("this is too long");
console.log("'this is too long' — success:", tooLong.success);
if (!tooLong.success) console.log("Error:", tooLong.error.issues[0].message);

// Pipe: coerce a string to a number, then validate as positive integer
const stringToPositiveInt = z
  .string()
  .pipe(z.transform((val) => Number(val)))
  .pipe(z.number().int().positive());

console.log("'42' piped to positive int:", stringToPositiveInt.parse("42"));

const negativeResult = stringToPositiveInt.safeParse("-5");
console.log("'-5' piped to positive int — success:", negativeResult.success);

const floatResult = stringToPositiveInt.safeParse("3.14");
console.log("'3.14' piped to positive int — success:", floatResult.success);

// --- 2. Transforms (standalone) ---
// z.transform() creates a standalone transform schema that accepts any input
// and transforms it. The callback can use ctx.issues and z.NEVER for validation.
// Expected output: values transformed regardless of input type.

console.log("\n--- Transforms (standalone) ---");

// Standalone transform — accepts any input, converts to string
const toString = z.transform((val) => String(val));

console.log("42 to string:", toString.parse(42));
console.log("true to string:", toString.parse(true));
console.log("null to string:", toString.parse(null));
console.log("[1,2,3] to string:", toString.parse([1, 2, 3]));

// Using ctx.issues inside a transform for validation
// Add issues to ctx and return z.NEVER for early exit
const safeParseInt = z.transform((val, ctx) => {
  const parsed = Number(val);
  if (isNaN(parsed)) {
    ctx.issues.push({
      code: "custom",
      message: `Cannot convert '${val}' to a number`,
    });
    return z.NEVER;
  }
  return Math.floor(parsed);
});

console.log("'123' parsed as int:", safeParseInt.parse("123"));
console.log("'3.7' parsed as int:", safeParseInt.parse("3.7"));

const nanResult = safeParseInt.safeParse("not a number");
console.log("'not a number' — success:", nanResult.success);
if (!nanResult.success) console.log("Error:", nanResult.error.issues[0].message);

// --- 3. .transform() method ---
// The .transform() method chains a transform onto an existing schema.
// Input is validated first by the base schema, then the transform runs.
// Expected output: input validated first, then transformed.

console.log("\n--- .transform() method ---");

// Validate as string first, then get length
const strLength = z.string().transform((val) => val.length);

console.log("'hello'.length:", strLength.parse("hello"));
console.log("''.length:", strLength.parse(""));

// Non-string input fails at the validation step
const notString = strLength.safeParse(123);
console.log("123 as string transform — success:", notString.success);
if (!notString.success) console.log("Error:", notString.error.issues[0].message);

// Transform to a different type
const csvToArray = z.string().transform((val) => val.split(",").map((s) => s.trim()));

console.log("CSV to array:", csvToArray.parse("apple, banana, cherry"));
console.log("Single value:", csvToArray.parse("solo"));

// Async transforms — use .parseAsync() to handle async transform callbacks
const asyncLookup = z.string().transform(async (val) => {
  // Simulate an async operation (e.g., database lookup)
  await new Promise((resolve) => setTimeout(resolve, 10));
  return { username: val, verified: true };
});

try {
  const asyncResult = await asyncLookup.parseAsync("alice");
  console.log("Async transform result:", asyncResult);
} catch (err) {
  console.log("Async transform error:", err);
}

// --- 4. .preprocess() ---
// z.preprocess() applies a preprocessing function before the schema validates.
// Unlike .transform() which runs after validation, .preprocess() runs before.
// Expected output: input preprocessed (coerced) before validation occurs.

console.log("\n--- .preprocess() ---");

// Preprocess: coerce string to number before validating as number
const coercedNumber = z.preprocess(
  (val) => (typeof val === "string" ? Number(val) : val),
  z.number().int().positive(),
);

console.log("'42' preprocessed to number:", coercedNumber.parse("42"));
console.log("7 (already a number):", coercedNumber.parse(7));

// Fails validation after preprocessing
const invalidCoerced = coercedNumber.safeParse("not a number");
console.log("'not a number' preprocessed — success:", invalidCoerced.success);

// Preprocess with type annotation to narrow the input type
const trimmedString = z.preprocess(
  (val: unknown): string => String(val).trim(),
  z.string().min(1, "String must not be empty after trimming"),
);

console.log("'  hello  ' trimmed:", trimmedString.parse("  hello  "));

const emptyTrimmed = trimmedString.safeParse("   ");
console.log("'   ' trimmed — success:", emptyTrimmed.success);
if (!emptyTrimmed.success) console.log("Error:", emptyTrimmed.error.issues[0].message);

// --- 5. Refinements — .refine() ---
// .refine() adds custom validation logic to a schema. The refinement function
// returns a boolean (or promise for async). If false, validation fails.
// Expected output: custom validation applied after base schema validates.

console.log("\n--- Refinements — .refine() ---");

// Basic refinement — check if string is non-empty after trimming
const nonEmptyString = z.string().refine(
  (val) => val.trim().length > 0,
  "String must not be empty or whitespace-only",
);

console.log("'hello' refined:", nonEmptyString.parse("hello"));

const emptyRefine = nonEmptyString.safeParse("   ");
console.log("'   ' refined — success:", emptyRefine.success);
if (!emptyRefine.success) console.log("Error:", emptyRefine.error.issues[0].message);

// Custom error message with path — attach error to a specific field
const passwordSchema = z
  .object({
    password: z.string(),
    confirm: z.string(),
  })
  .refine((data) => data.password === data.confirm, {
    message: "Passwords don't match",
    path: ["confirm"], // attach error to the 'confirm' field
  });

const matchResult = passwordSchema.parse({ password: "secret", confirm: "secret" });
console.log("Matching passwords:", matchResult);

const mismatchResult = passwordSchema.safeParse({ password: "secret", confirm: "wrong" });
console.log("Mismatched passwords — success:", mismatchResult.success);
if (!mismatchResult.success) {
  console.log("Error path:", mismatchResult.error.issues[0].path);
  console.log("Error message:", mismatchResult.error.issues[0].message);
}

// abort parameter — stop validation early on refinement failure
const ageSchema = z
  .number()
  .refine((val) => val >= 0, { message: "Age must be non-negative", abort: true })
  .refine((val) => val <= 150, { message: "Age must be realistic" });

console.log("Valid age 25:", ageSchema.parse(25));

// With abort: true, the second refinement won't run if the first fails
const negativeAge = ageSchema.safeParse(-5);
console.log(
  "Negative age — issues count:",
  negativeAge.success ? 0 : negativeAge.error.issues.length,
);
if (!negativeAge.success) console.log("Error:", negativeAge.error.issues[0].message);

// Async refinement — useful for database lookups, API calls, etc.
const uniqueUsername = z.string().refine(
  async (val) => {
    // Simulate checking if username is taken
    await new Promise((resolve) => setTimeout(resolve, 10));
    const taken = ["admin", "root", "system"];
    return !taken.includes(val);
  },
  "Username is already taken",
);

try {
  const available = await uniqueUsername.safeParseAsync("alice");
  console.log("'alice' available:", available.success);

  const takenResult = await uniqueUsername.safeParseAsync("admin");
  console.log("'admin' available:", takenResult.success);
  if (!takenResult.success) console.log("Error:", takenResult.error.issues[0].message);
} catch (err) {
  console.log("Async refinement error:", err);
}

// --- 6. .superRefine() ---
// .superRefine() gives full control over the validation context.
// Use ctx.addIssue() to report multiple issues from a single refinement.
// Expected output: multiple validation issues reported at once.

console.log("\n--- .superRefine() ---");

// superRefine — report multiple issues at once
const strongPassword = z.string().superRefine((val, ctx) => {
  if (val.length < 8) {
    ctx.addIssue({
      code: "too_small",
      type: "string",
      minimum: 8,
      inclusive: true,
      message: "Password must be at least 8 characters",
    });
  }
  if (!/[A-Z]/.test(val)) {
    ctx.addIssue({
      code: "custom",
      message: "Password must contain at least one uppercase letter",
    });
  }
  if (!/[0-9]/.test(val)) {
    ctx.addIssue({
      code: "custom",
      message: "Password must contain at least one digit",
    });
  }
});

console.log("'StrongPass1' valid:", strongPassword.safeParse("StrongPass1").success);

// Weak password — multiple issues reported
const weakResult = strongPassword.safeParse("weak");
console.log("'weak' — success:", weakResult.success);
if (!weakResult.success) {
  console.log("Number of issues:", weakResult.error.issues.length);
  weakResult.error.issues.forEach((issue, i) => {
    console.log(`  Issue ${i + 1}:`, issue.message);
  });
}

// superRefine with custom error codes and params
const evenNumber = z.number().superRefine((val, ctx) => {
  if (val % 2 !== 0) {
    ctx.addIssue({
      code: "custom",
      message: `${val} is not an even number`,
      params: { value: val, expected: "even" },
    });
  }
});

console.log("4 is even:", evenNumber.safeParse(4).success);

const oddResult = evenNumber.safeParse(7);
console.log("7 is even:", oddResult.success);
if (!oddResult.success) console.log("Error:", oddResult.error.issues[0].message);

// --- 7. .check() ---
// .check() is a low-level refinement API. You can pass it standalone check
// instances created by z.refine() or z.superRefine(). This is the building
// block used internally by Zod's built-in validators like .min(), .max(), etc.
// Expected output: structured validation using check instances.

console.log("\n--- .check() ---");

// .check() with a standalone refine check instance
const isPositive = z.refine(
  (val: number) => val > 0,
  { message: "Must be positive" },
);
const isEven = z.refine(
  (val: number) => val % 2 === 0,
  { message: "Must be even" },
);

// Compose multiple checks onto a number schema
const positiveEven = z.number().check(isPositive, isEven);

console.log("4 is positive even:", positiveEven.safeParse(4).success);
console.log("6 is positive even:", positiveEven.safeParse(6).success);

const checkFail = positiveEven.safeParse(3);
console.log("3 is positive even:", checkFail.success);
if (!checkFail.success) console.log("Error:", checkFail.error.issues[0].message);

const negativeCheck = positiveEven.safeParse(-2);
console.log("-2 is positive even:", negativeCheck.success);
if (!negativeCheck.success) console.log("Error:", negativeCheck.error.issues[0].message);

// --- 8. Codecs Reference ---
// Zod provides codecs for bidirectional transforms — schemas that can both
// decode (parse) and encode (serialize) data. While .transform() is
// unidirectional (input → output), codecs support both directions.
// For full details, see: https://zod.dev/codecs

console.log("\n--- Codecs Reference ---");

// Codec: bidirectional transform (ISO string <-> Date)
const dateCodec = z.codec(
  z.iso.datetime(), // input schema: ISO date string
  z.date(), // output schema: Date object
  {
    decode: (isoString) => new Date(isoString), // ISO string → Date
    encode: (date) => date.toISOString(), // Date → ISO string
  },
);

// Decode: string -> Date
const decoded = dateCodec.decode("2024-01-15T10:30:00.000Z");
console.log("Decoded date:", decoded);
console.log("Type:", typeof decoded, decoded instanceof Date);

// Encode: Date -> string
const encoded = dateCodec.encode(new Date("2024-06-01T12:00:00Z"));
console.log("Encoded string:", encoded);
console.log("Type:", typeof encoded);
