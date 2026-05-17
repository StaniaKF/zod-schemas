// ============================================================
// File: examples/03f-api-unions-intersections-records.ts
// Source: https://zod.dev/api
// Description: Zod API — Unions, Intersections & Records.
//   Covers z.union, z.xor, z.discriminatedUnion,
//   z.intersection, z.record, z.partialRecord, z.looseRecord.
// ============================================================

import { z } from "zod";

console.log("=== Zod API — Unions, Intersections & Records ===\n");

// --- 1. Unions ---
// z.union() creates a schema that accepts values matching ANY of the
// provided schemas. It tries each schema in order and returns the result
// of the first match. Access member schemas via .options.
// Expected output: values matching any member schema are accepted

console.log("--- Unions ---");

const StringOrNumber = z.union([z.string(), z.number()]);

console.log("Parse string:", StringOrNumber.parse("hello"));
console.log("Parse number:", StringOrNumber.parse(42));

// Fails for non-matching types
const invalidUnion = StringOrNumber.safeParse(true);
console.log("Parse boolean — success:", invalidUnion.success);
if (!invalidUnion.success) {
  console.log("Error:", invalidUnion.error.issues[0].message);
}

// --- 1a. Union — .options property ---
// The .options property gives access to the array of member schemas.

console.log("\n--- Union — .options ---");

console.log("Number of options:", StringOrNumber.options.length);
console.log("First option parses 'hi':", StringOrNumber.options[0].parse("hi"));
console.log("Second option parses 99:", StringOrNumber.options[1].parse(99));

// --- 1b. Union — Order matters (first match wins) ---
// When multiple schemas could match, the first matching schema wins.
// Expected output: the first matching schema determines the parse result

console.log("\n--- Union — Order Matters ---");

const GeneralFirst = z.union([z.string(), z.string().email()]);
const SpecificFirst = z.union([z.string().email(), z.string()]);

// Both accept a valid email
console.log("General first, email input:", GeneralFirst.parse("user@example.com"));
console.log("Specific first, email input:", SpecificFirst.parse("user@example.com"));

// With a non-email string: GeneralFirst accepts it (string matches first)
console.log("General first, plain string:", GeneralFirst.parse("not-an-email"));

// SpecificFirst also accepts it because z.string() is the second option
console.log("Specific first, plain string:", SpecificFirst.parse("not-an-email"));

// More practical example: object unions where order determines which shape is tried first
const Circle = z.object({ kind: z.literal("circle"), radius: z.number() });
const Shape = z.object({ kind: z.string(), area: z.number().optional() });

const ShapeUnion = z.union([Circle, Shape]);
const circleResult = ShapeUnion.parse({ kind: "circle", radius: 5 });
console.log("Circle matched first:", circleResult);

// --- 2. Exclusive Unions (XOR) ---
// z.xor() creates a schema where EXACTLY ONE member must match.
// If zero or multiple schemas match, parsing fails.
// Expected output: succeeds only when exactly one schema matches

console.log("\n--- Exclusive Unions (XOR) ---");

const StringXorNumber = z.xor([z.string(), z.number()]);

console.log("XOR string:", StringXorNumber.parse("hello"));
console.log("XOR number:", StringXorNumber.parse(42));

// Zero match — fails
const zeroMatch = StringXorNumber.safeParse(true);
console.log("XOR boolean (zero match) — success:", zeroMatch.success);

// XOR with overlapping object schemas
const HasName = z.object({ name: z.string() });
const HasAge = z.object({ age: z.number() });
const NameXorAge = z.xor([HasName, HasAge]);

console.log("XOR only name:", NameXorAge.parse({ name: "Alice" }));
console.log("XOR only age:", NameXorAge.parse({ age: 30 }));

// Both match — fails (multiple match)
const bothMatch = NameXorAge.safeParse({ name: "Alice", age: 30 });
console.log("XOR both match — success:", bothMatch.success);
if (!bothMatch.success) {
  console.log("Error (multiple match):", bothMatch.error.issues[0].message);
}

// --- 3. Discriminated Unions ---
// z.discriminatedUnion() is an optimized union for object schemas that
// share a common discriminator key. Zod reads the discriminator value
// and jumps directly to the correct schema — more efficient with better errors.
// Expected output: parsing routes to the correct schema based on discriminator

console.log("\n--- Discriminated Unions ---");

const Result = z.discriminatedUnion("status", [
  z.object({ status: z.literal("success"), data: z.string() }),
  z.object({ status: z.literal("error"), message: z.string() }),
]);

const success = Result.parse({ status: "success", data: "All good!" });
console.log("Discriminated success:", success);

const error = Result.parse({ status: "error", message: "Something went wrong" });
console.log("Discriminated error:", error);

// Invalid discriminator value
const invalidDisc = Result.safeParse({ status: "pending", info: "waiting" });
console.log("Invalid discriminator — success:", invalidDisc.success);
if (!invalidDisc.success) {
  console.log("Error:", invalidDisc.error.issues[0].message);
}

// More complex discriminated union: shape types
const ShapeSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("circle"), radius: z.number() }),
  z.object({ type: z.literal("rectangle"), width: z.number(), height: z.number() }),
  z.object({ type: z.literal("triangle"), base: z.number(), height: z.number() }),
]);

console.log("Circle:", ShapeSchema.parse({ type: "circle", radius: 5 }));
console.log("Rectangle:", ShapeSchema.parse({ type: "rectangle", width: 10, height: 20 }));
console.log("Triangle:", ShapeSchema.parse({ type: "triangle", base: 6, height: 8 }));

// Wrong fields for the discriminator value — gives a targeted error
const wrongFields = ShapeSchema.safeParse({ type: "circle", width: 10 });
console.log("Circle with wrong fields — success:", wrongFields.success);
if (!wrongFields.success) {
  console.log("Error:", wrongFields.error.issues[0].message);
}

// --- 4. Intersections ---
// z.intersection() combines two schemas with a logical AND (like TypeScript's &).
// The input must satisfy BOTH schemas.
// For object schemas, prefer .extend() — cleaner types and better errors.
// Expected output: only values satisfying both schemas pass validation

console.log("\n--- Intersections ---");

const HasId = z.object({ id: z.string() });
const HasTimestamps = z.object({ createdAt: z.string(), updatedAt: z.string() });

const Entity = z.intersection(HasId, HasTimestamps);

const entity = Entity.parse({
  id: "abc-123",
  createdAt: "2024-01-01",
  updatedAt: "2024-06-15",
});
console.log("Intersection result:", entity);

// Missing fields from either schema fails
const missingTimestamps = Entity.safeParse({ id: "abc-123" });
console.log("Missing timestamps — success:", missingTimestamps.success);

const missingId = Entity.safeParse({ createdAt: "2024-01-01", updatedAt: "2024-06-15" });
console.log("Missing id — success:", missingId.success);

// --- 4a. Intersections — Prefer .extend() for objects ---
// .extend() produces simpler inferred types and better error messages.
// Use intersections for non-object schemas or true intersection semantics.

console.log("\n--- Intersections — Prefer .extend() ---");

const Base = z.object({ id: z.string() });
const WithName = Base.extend({ name: z.string() });

console.log("extend() result:", WithName.parse({ id: "1", name: "Alice" }));

// Using intersection — same runtime result but messier types
const WithNameIntersection = z.intersection(
  z.object({ id: z.string() }),
  z.object({ name: z.string() }),
);
console.log("intersection() result:", WithNameIntersection.parse({ id: "1", name: "Alice" }));

// Intersection is useful for non-object combinations
const NonEmpty = z.string().min(1);
const MaxLen = z.string().max(10);
const Bounded = z.intersection(NonEmpty, MaxLen);

console.log("Bounded string:", Bounded.parse("hello"));

const tooLong = Bounded.safeParse("this string is way too long");
console.log("Too long — success:", tooLong.success);

const empty = Bounded.safeParse("");
console.log("Empty — success:", empty.success);

// --- 5. Records ---
// z.record() creates a schema for objects with dynamic keys.
// Keys can be strings, numbers, symbols, enums, or literals.
// Expected output: records validate both keys and values

console.log("\n--- Records ---");

const Scores = z.record(z.string(), z.number());
console.log("Scores:", Scores.parse({ alice: 95, bob: 87, charlie: 92 }));

// Invalid value type
const invalidValue = Scores.safeParse({ alice: "not a number" });
console.log("Invalid value — success:", invalidValue.success);
if (!invalidValue.success) {
  console.log("Error:", invalidValue.error.issues[0].message);
}

// --- 5a. Records — Enum keys (exhaustive records) ---
// When using an enum as the key schema, Zod enforces that ALL enum values
// must be present as keys. This creates an exhaustive record.
// Expected output: all enum values must be present; missing keys fail

console.log("\n--- Records — Enum Keys (Exhaustive) ---");

const Role = z.enum(["admin", "user", "guest"]);
const Permissions = z.record(Role, z.boolean());

const perms = Permissions.parse({ admin: true, user: true, guest: false });
console.log("Exhaustive record:", perms);

// Missing a role — fails
const missingRole = Permissions.safeParse({ admin: true, user: true });
console.log("Missing 'guest' key — success:", missingRole.success);
if (!missingRole.success) {
  console.log("Error:", missingRole.error.issues[0].message);
}

// --- 5b. Records — Numeric key validation ---
// z.number() as the key schema coerces string keys to numbers and validates them.
// Expected output: numeric keys validated; non-numeric string keys fail

console.log("\n--- Records — Numeric Keys ---");

const IndexedData = z.record(z.number(), z.string());

const indexed = IndexedData.parse({ 0: "first", 1: "second", 2: "third" });
console.log("Numeric keys:", indexed);

// Non-numeric key fails
const nonNumeric = IndexedData.safeParse({ abc: "value" });
console.log("Non-numeric key — success:", nonNumeric.success);
if (!nonNumeric.success) {
  console.log("Error:", nonNumeric.error.issues[0].message);
}

// --- 6. z.partialRecord() ---
// z.partialRecord() creates a record that does NOT enforce exhaustiveness
// for enum/literal keys. Missing keys are allowed.
// Expected output: partial records accept objects with only some enum keys

console.log("\n--- z.partialRecord() ---");

const Color = z.enum(["red", "green", "blue"]);
const ColorValues = z.partialRecord(Color, z.number());

// Only some keys present — valid
const partial = ColorValues.parse({ red: 255 });
console.log("Partial record (only red):", partial);

// All keys present — also valid
const full = ColorValues.parse({ red: 255, green: 128, blue: 0 });
console.log("Partial record (all keys):", full);

// Empty object — valid
const emptyRecord = ColorValues.parse({});
console.log("Partial record (empty):", emptyRecord);

// Compare with z.record() which requires all keys
const ExhaustiveColors = z.record(Color, z.number());
const exhaustiveInvalid = ExhaustiveColors.safeParse({ red: 255 });
console.log("Exhaustive record missing keys — success:", exhaustiveInvalid.success);

// --- 7. z.looseRecord() ---
// z.looseRecord() passes through non-matching keys unchanged (like z.looseObject()).
// Keys that don't match the key schema are preserved without validation.
// Useful with intersections for "pattern properties".
// Expected output: matching keys validated; non-matching keys pass through

console.log("\n--- z.looseRecord() ---");

const Config = z.looseRecord(z.string().startsWith("opt_"), z.boolean());

const config = Config.parse({
  opt_debug: true,
  opt_verbose: false,
  name: "my-app",       // non-matching key — passes through
  version: 2,           // non-matching key — passes through
});
console.log("Loose record:", config);

// Loose record with intersection — pattern properties
const BaseConfig = z.object({
  name: z.string(),
  version: z.number(),
});

const DynamicFlags = z.looseRecord(z.string().startsWith("flag_"), z.boolean());
const AppConfig = z.intersection(BaseConfig, DynamicFlags);

const appConfig = AppConfig.parse({
  name: "my-app",
  version: 1,
  flag_dark_mode: true,
  flag_beta: false,
});
console.log("Intersection with loose record:", appConfig);

// Matching keys with invalid values still fail
const NumericRecord = z.looseRecord(z.number(), z.string());

const mixed = NumericRecord.parse({
  0: "zero",
  1: "one",
  name: "not a numeric key",  // passes through unchanged
});
console.log("Loose numeric record:", mixed);

const invalidMatch = NumericRecord.safeParse({ 0: 123 });
console.log("Matching key with invalid value — success:", invalidMatch.success);
if (!invalidMatch.success) {
  console.log("Error:", invalidMatch.error.issues[0].message);
}
