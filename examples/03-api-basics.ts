// ============================================================
// File: examples/03-api.ts
// Source: https://zod.dev/api
// Description: Zod API — the full range of schema types and
//   methods: primitives, objects, arrays, unions, transforms,
//   refinements, pipes, tuples, enums, and records.
// ============================================================

import { z } from "zod";

console.log("=== Zod API ===\n");

// --- 1. Primitive Schemas ---
// Zod provides schemas for all JavaScript primitive types.
// Each one validates that the input is the correct type.
// Expected output: each primitive parsed and logged successfully

console.log("--- Primitive Schemas ---");

const str = z.string().parse("hello");
console.log("z.string():", str);

const num = z.number().parse(42);
console.log("z.number():", num);

const bool = z.boolean().parse(true);
console.log("z.boolean():", bool);

const date = z.date().parse(new Date());
console.log("z.date():", date);

const bigint = z.bigint().parse(100n);
console.log("z.bigint():", bigint);

const undef = z.undefined().parse(undefined);
console.log("z.undefined():", undef);

const nul = z.null().parse(null);
console.log("z.null():", nul);

// --- 2. Object Schemas ---
// z.object() defines schemas for structured objects with named fields.
// Fields are required by default. Use .optional() for optional fields.
// Object schemas support methods: pick, omit, partial, extend, merge.
// Expected output: object parsing and method demonstrations

console.log("\n--- Object Schemas ---");

const personSchema = z.object({
  name: z.string(),
  age: z.number(),
  email: z.string().optional(),
});

const person = personSchema.parse({ name: "Alice", age: 30 });
console.log("Person (email optional, omitted):", person);

const personWithEmail = personSchema.parse({
  name: "Bob",
  age: 25,
  email: "bob@example.com",
});
console.log("Person (email provided):", personWithEmail);

// pick: select specific fields
const nameOnly = personSchema.pick({ name: true });
console.log("pick({name}):", nameOnly.parse({ name: "Charlie" }));

// omit: exclude specific fields
const noAge = personSchema.omit({ age: true });
console.log("omit({age}):", noAge.parse({ name: "Diana" }));

// partial: make all fields optional
const partialPerson = personSchema.partial();
console.log("partial():", partialPerson.parse({ name: "Eve" }));

// extend: add new fields to an existing schema
const employeeSchema = personSchema.extend({
  role: z.string(),
});
console.log(
  "extend({role}):",
  employeeSchema.parse({ name: "Frank", age: 40, role: "Engineer" }),
);

// merge: combine two object schemas
const addressSchema = z.object({
  city: z.string(),
  zip: z.string(),
});
const personWithAddress = personSchema.merge(addressSchema);
console.log(
  "merge(address):",
  personWithAddress.parse({
    name: "Grace",
    age: 35,
    city: "Portland",
    zip: "97201",
  }),
);

// --- 3. Array Schemas ---
// z.array() validates arrays where every element matches a schema.
// Constraint methods: min, max, nonempty, length.
// Expected output: array parsing with various constraints

console.log("\n--- Array Schemas ---");

const stringArray = z.array(z.string());
console.log("z.array(z.string()):", stringArray.parse(["a", "b", "c"]));

const numberArray = z.array(z.number());
console.log("z.array(z.number()):", numberArray.parse([1, 2, 3]));

// min: minimum number of elements
const atLeastTwo = z.array(z.number()).min(2);
console.log("min(2):", atLeastTwo.parse([10, 20, 30]));

// max: maximum number of elements
const atMostThree = z.array(z.string()).max(3);
console.log("max(3):", atMostThree.parse(["x", "y"]));

// nonempty: at least one element
const nonEmpty = z.array(z.number()).nonempty();
console.log("nonempty():", nonEmpty.parse([42]));

// length: exact number of elements
const exactlyTwo = z.array(z.string()).length(2);
console.log("length(2):", exactlyTwo.parse(["hello", "world"]));

// Demonstrating array validation failure with safeParse
const minThreeResult = z.array(z.number()).min(3).safeParse([1]);
if (!minThreeResult.success) {
  console.log("Array min(3) failed for [1]:", minThreeResult.error.issues[0].message);
}

// --- 4. Union Types and Literals ---
// z.union() accepts a value matching any of the given schemas.
// z.discriminatedUnion() optimizes unions using a shared discriminator field.
// z.literal() matches an exact primitive value.
// Expected output: union and literal parsing demonstrations

console.log("\n--- Union Types and Literals ---");

// z.literal: exact value matching
const tuna = z.literal("tuna");
console.log("z.literal('tuna'):", tuna.parse("tuna"));

const fortyTwo = z.literal(42);
console.log("z.literal(42):", fortyTwo.parse(42));

const trueLiteral = z.literal(true);
console.log("z.literal(true):", trueLiteral.parse(true));

// z.union: value must match one of the schemas
const stringOrNumber = z.union([z.string(), z.number()]);
console.log("union([string, number]) with 'hi':", stringOrNumber.parse("hi"));
console.log("union([string, number]) with 99:", stringOrNumber.parse(99));

// z.discriminatedUnion: optimized union with a shared key
const shapeSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("circle"), radius: z.number() }),
  z.object({ type: z.literal("square"), side: z.number() }),
]);

const circle = shapeSchema.parse({ type: "circle", radius: 5 });
console.log("discriminatedUnion (circle):", circle);

const square = shapeSchema.parse({ type: "square", side: 10 });
console.log("discriminatedUnion (square):", square);

// Union validation failure
const unionResult = stringOrNumber.safeParse(true);
if (!unionResult.success) {
  console.log("union([string, number]) failed for true:", unionResult.error.issues[0].message);
}

// --- 5. Transforms, Refinements, and Pipes ---
// .transform() converts the parsed value into a different shape.
// .refine() adds custom validation logic beyond type checking.
// .superRefine() gives full control over error reporting.
// .pipe() chains schemas together — output of one feeds into the next.
// Expected output: transform, refine, superRefine, and pipe demonstrations

console.log("\n--- Transforms, Refinements, and Pipes ---");

// .transform(): convert parsed value
const stringToLength = z.string().transform((val) => val.length);
console.log("transform (string to length):", stringToLength.parse("hello"));

const trimmed = z.string().transform((val) => val.trim());
console.log("transform (trim):", trimmed.parse("  spaces  "));

// .refine(): custom validation
const positiveNumber = z.number().refine((n) => n > 0, {
  message: "Number must be positive",
});
console.log("refine (positive):", positiveNumber.parse(5));

const refineResult = positiveNumber.safeParse(-3);
if (!refineResult.success) {
  console.log("refine failed for -3:", refineResult.error.issues[0].message);
}

// .superRefine(): full control over error reporting
const passwordSchema = z.string().superRefine((val, ctx) => {
  if (val.length < 8) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Password must be at least 8 characters",
    });
  }
  if (!/[A-Z]/.test(val)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Password must contain an uppercase letter",
    });
  }
});

console.log("superRefine (valid password):", passwordSchema.parse("StrongPass1"));

const weakPassword = passwordSchema.safeParse("weak");
if (!weakPassword.success) {
  console.log("superRefine failed for 'weak':");
  for (const issue of weakPassword.error.issues) {
    console.log("  -", issue.message);
  }
}

// .pipe(): chain schemas together
// First coerce string to number, then validate it's positive
const stringToPositive = z
  .string()
  .transform((val) => Number(val))
  .pipe(z.number().positive());

console.log("pipe (string -> positive number):", stringToPositive.parse("42"));

const pipeResult = stringToPositive.safeParse("-5");
if (!pipeResult.success) {
  console.log("pipe failed for '-5':", pipeResult.error.issues[0].message);
}

// --- 6. Tuples, Enums, and Records ---
// z.tuple() validates fixed-length arrays with specific types per position.
// z.enum() creates a schema from a list of allowed string values.
// z.nativeEnum() wraps a TypeScript enum.
// z.record() validates objects with dynamic keys.
// Expected output: tuple, enum, nativeEnum, and record demonstrations

console.log("\n--- Tuples, Enums, and Records ---");

// z.tuple: fixed-length array with typed positions
const coordinate = z.tuple([z.number(), z.number()]);
console.log("tuple [number, number]:", coordinate.parse([10, 20]));

const mixed = z.tuple([z.string(), z.number(), z.boolean()]);
console.log("tuple [string, number, boolean]:", mixed.parse(["hi", 1, true]));

// z.enum: allowed string values
const colorEnum = z.enum(["red", "green", "blue"]);
console.log("enum('red'):", colorEnum.parse("red"));
console.log("enum options:", colorEnum.options);

const enumResult = colorEnum.safeParse("purple");
if (!enumResult.success) {
  console.log("enum failed for 'purple':", enumResult.error.issues[0].message);
}

// z.nativeEnum: wraps a TypeScript enum
enum Direction {
  Up = "UP",
  Down = "DOWN",
  Left = "LEFT",
  Right = "RIGHT",
}

const directionSchema = z.nativeEnum(Direction);
console.log("nativeEnum(Direction.Up):", directionSchema.parse("UP"));

const nativeEnumResult = directionSchema.safeParse("DIAGONAL");
if (!nativeEnumResult.success) {
  console.log("nativeEnum failed for 'DIAGONAL':", nativeEnumResult.error.issues[0].message);
}

// z.record: objects with dynamic string keys and typed values
const scoreRecord = z.record(z.string(), z.number());
console.log(
  "record(string, number):",
  scoreRecord.parse({ alice: 95, bob: 87, charlie: 92 }),
);

// Record with enum keys
const colorValues = z.record(colorEnum, z.string());
console.log(
  "record(colorEnum, string):",
  colorValues.parse({ red: "#ff0000", green: "#00ff00", blue: "#0000ff" }),
);
