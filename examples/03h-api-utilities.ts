// ============================================================
// File: examples/03h-api-utilities.ts
// Source: https://zod.dev/api
// Description: Zod API — Utilities & Special Types: Optionals,
//   Nullables, Nullish, Unknown/Any/Never, Defaults, Prefaults,
//   Catch, Branded types, Readonly, JSON, Functions, Custom,
//   Instanceof, and Apply.
// ============================================================

import { z } from "zod";

console.log("=== Zod API — Utilities & Special Types ===\n");

// --- 1. Optionals ---
// Make a schema accept `undefined` in addition to its base type.
// Create with z.optional(schema) or .optional() method.
// Use .unwrap() to get the inner schema back.
// Expected output: Optional schemas accept both the base type and undefined

console.log("--- Optionals ---");

// z.optional(schema) — wraps any schema to also accept undefined
const optionalString = z.optional(z.string());
console.log("Optional string with value:", optionalString.parse("hello"));
console.log("Optional string with undefined:", optionalString.parse(undefined));

// .optional() method — equivalent shorthand
const optionalNumber = z.number().optional();
console.log("Optional number with value:", optionalNumber.parse(42));
console.log("Optional number with undefined:", optionalNumber.parse(undefined));

// .unwrap() — retrieve the inner schema
const inner = optionalString.unwrap();
console.log("Unwrapped schema parses string:", inner.parse("world"));

// Fails for null (only undefined is accepted)
const optResult = optionalString.safeParse(null);
console.log("Optional string with null fails:", !optResult.success);

// --- 2. Nullables ---
// Make a schema accept `null` in addition to its base type.
// Create with z.nullable(schema) or .nullable() method.
// Use .unwrap() to get the inner schema.
// Expected output: Nullable schemas accept both the base type and null

console.log("\n--- Nullables ---");

// z.nullable(schema) — wraps any schema to also accept null
const nullableString = z.nullable(z.string());
console.log("Nullable string with value:", nullableString.parse("hello"));
console.log("Nullable string with null:", nullableString.parse(null));

// .nullable() method — equivalent shorthand
const nullableNumber = z.number().nullable();
console.log("Nullable number with value:", nullableNumber.parse(42));
console.log("Nullable number with null:", nullableNumber.parse(null));

// .unwrap() — retrieve the inner schema
const innerSchema = nullableString.unwrap();
console.log("Unwrapped schema parses string:", innerSchema.parse("world"));

// Fails for undefined (only null is accepted)
const nullableResult = nullableString.safeParse(undefined);
console.log("Nullable string with undefined fails:", !nullableResult.success);

// --- 3. Nullish ---
// Make a schema accept both null and undefined.
// Combination of .optional() and .nullable().
// Create with z.nullish(schema) or .nullish() method.
// Expected output: Nullish schemas accept the base type, null, and undefined

console.log("\n--- Nullish ---");

// z.nullish(schema) — accepts base type, null, and undefined
const nullishString = z.nullish(z.string());
console.log("Nullish string with value:", nullishString.parse("hello"));
console.log("Nullish string with null:", nullishString.parse(null));
console.log("Nullish string with undefined:", nullishString.parse(undefined));

// .nullish() method — equivalent shorthand
const nullishNumber = z.number().nullish();
console.log("Nullish number with value:", nullishNumber.parse(100));
console.log("Nullish number with null:", nullishNumber.parse(null));
console.log("Nullish number with undefined:", nullishNumber.parse(undefined));

// Still rejects wrong types
const nullishResult = nullishString.safeParse(123);
console.log("Nullish string with number fails:", !nullishResult.success);

// --- 4. Unknown / Any / Never ---
// Special top and bottom types:
// - z.unknown() — accepts any value (type-safe: infers as unknown)
// - z.any() — accepts any value (not type-safe: infers as any)
// - z.never() — accepts no value at all
// Expected output: z.unknown() and z.any() accept everything; z.never() rejects everything

console.log("\n--- Unknown / Any / Never ---");

// z.unknown() — accepts any value, infers as unknown
const unknownSchema = z.unknown();
console.log("Unknown with string:", unknownSchema.parse("hello"));
console.log("Unknown with number:", unknownSchema.parse(42));
console.log("Unknown with object:", unknownSchema.parse({ a: 1 }));
console.log("Unknown with null:", unknownSchema.parse(null));

// z.any() — accepts any value, infers as any (less type-safe)
const anySchema = z.any();
console.log("Any with boolean:", anySchema.parse(true));
console.log("Any with array:", anySchema.parse([1, 2, 3]));

// z.never() — rejects all values
const neverSchema = z.never();
const neverResult1 = neverSchema.safeParse("anything");
console.log("Never rejects string:", !neverResult1.success);
const neverResult2 = neverSchema.safeParse(undefined);
console.log("Never rejects undefined:", !neverResult2.success);

// --- 5. Defaults ---
// Use .default(value) to provide a default value when input is undefined.
// The default short-circuits parsing — if input is undefined, the default
// value is returned directly without going through the schema's pipeline.
// You can also pass a function that returns the default value.
// Expected output: undefined inputs are replaced with the default value

console.log("\n--- Defaults ---");

// .default(value) — provides a fallback for undefined
const stringWithDefault = z.string().default("fallback");
console.log("With value:", stringWithDefault.parse("hello"));
console.log("With undefined:", stringWithDefault.parse(undefined));

// .default(() => value) — function form for dynamic defaults
const randomDefault = z.number().default(() => Math.random());
console.log("Dynamic default 1:", randomDefault.parse(undefined));
console.log("Dynamic default 2:", randomDefault.parse(undefined));
console.log("With explicit value:", randomDefault.parse(99));

// Default short-circuits: the default value is NOT validated
// This means the default bypasses transforms and refinements
const transformed = z.string().transform((s) => s.toUpperCase()).default("hello");
console.log("Default short-circuits (no transform):", transformed.parse(undefined));
console.log("Explicit value is transformed:", transformed.parse("world"));

// --- 6. Prefaults ---
// Use .prefault(value) to provide a default value when input is undefined,
// but unlike .default(), the value goes through the full parsing pipeline
// (including transforms and refinements). It does NOT short-circuit.
// Expected output: The prefault value is processed through the full schema pipeline

console.log("\n--- Prefaults ---");

// .prefault(value) — default that goes through full parsing
const withPrefault = z.string().transform((s) => s.toUpperCase()).prefault("hello");
console.log("Prefault value is transformed:", withPrefault.parse(undefined));
console.log("Explicit value is also transformed:", withPrefault.parse("world"));

// Compare: .default() vs .prefault()
const withDefault = z.string().transform((s) => s.toUpperCase()).default("hello");
console.log("\n--- .default() vs .prefault() ---");
console.log("default(undefined):", withDefault.parse(undefined)); // "hello" (no transform)
console.log("prefault(undefined):", withPrefault.parse(undefined)); // "HELLO" (transformed)

// --- 7. Catch ---
// Use .catch(fallbackValue) to return a fallback value when validation fails
// (instead of throwing). Unlike .default() which handles undefined inputs,
// .catch() handles validation errors.
// You can also pass a function that receives the error context.
// Expected output: Invalid inputs return the catch value instead of failing

console.log("\n--- Catch ---");

// .catch(value) — fallback on validation failure
const stringWithCatch = z.string().catch("default");
console.log("Valid input:", stringWithCatch.parse("hello"));
console.log("Invalid input (number):", stringWithCatch.parse(42));
console.log("Invalid input (null):", stringWithCatch.parse(null));
console.log("Invalid input (undefined):", stringWithCatch.parse(undefined));

// .catch(ctx => value) — function form with error context
const withContext = z.number().catch((ctx) => {
  console.log("  Catch triggered, input was:", ctx.input);
  return -1;
});
console.log("\nWith context catch:", withContext.parse("not a number"));

// --- 8. Branded Types ---
// Use .brand<"Name">() to simulate nominal typing in TypeScript.
// Branded types add a phantom type brand that prevents accidentally
// mixing structurally identical types. The brand exists only at the
// type level — it has no runtime effect.
// Expected output: Branded schemas parse normally at runtime

console.log("\n--- Branded Types ---");

// .brand<"Name">() — adds a nominal type brand
const CatSchema = z.object({ name: z.string(), lives: z.number() }).brand<"Cat">();
const DogSchema = z.object({ name: z.string(), lives: z.number() }).brand<"Dog">();

// Both parse the same shape, but TypeScript treats them as different types
const cat = CatSchema.parse({ name: "Whiskers", lives: 9 });
console.log("Cat:", cat);

const brandedDog = DogSchema.parse({ name: "Rex", lives: 1 });
console.log("Dog:", brandedDog);

// At runtime, brands have no effect — it's purely a type-level distinction
console.log("Runtime values are plain objects (no brand marker):", typeof cat);

// z.$brand — access the brand symbol for type-level operations
console.log("Brand symbol exists:", typeof z.$brand === "symbol");

// --- 9. Readonly ---
// Use .readonly() to make the output immutable. Zod calls Object.freeze()
// on the parsed output. Works with objects, arrays, tuples, maps, and sets.
// Expected output: Parsed values are frozen; attempts to mutate throw in strict mode

console.log("\n--- Readonly ---");

// .readonly() on objects — output is Object.freeze()'d
const ReadonlyUser = z.object({
  name: z.string(),
  age: z.number(),
}).readonly();

const user = ReadonlyUser.parse({ name: "Alice", age: 30 });
console.log("Readonly user:", user);
console.log("Is frozen:", Object.isFrozen(user));

// .readonly() on arrays
const ReadonlyNumbers = z.array(z.number()).readonly();
const nums = ReadonlyNumbers.parse([1, 2, 3]);
console.log("Readonly array:", nums);
console.log("Array is frozen:", Object.isFrozen(nums));

// .readonly() on tuples
const ReadonlyTuple = z.tuple([z.string(), z.number()]).readonly();
const tuple = ReadonlyTuple.parse(["hello", 42]);
console.log("Readonly tuple:", tuple);
console.log("Tuple is frozen:", Object.isFrozen(tuple));

// --- 10. JSON ---
// Use z.json() to validate any JSON-encodable value. Accepts strings,
// numbers, booleans, null, arrays of JSON values, and objects with JSON values.
// Does NOT accept undefined, functions, or other non-JSON types.
// Expected output: JSON-encodable values pass; non-JSON values fail

console.log("\n--- JSON ---");

// z.json() — validates any JSON-encodable value
const jsonSchema = z.json();

console.log("String:", jsonSchema.parse("hello"));
console.log("Number:", jsonSchema.parse(42));
console.log("Boolean:", jsonSchema.parse(true));
console.log("Null:", jsonSchema.parse(null));
console.log("Array:", jsonSchema.parse([1, "two", null]));
console.log("Object:", jsonSchema.parse({ key: "value", nested: { a: 1 } }));

// Non-JSON values fail
const undefinedJsonResult = jsonSchema.safeParse(undefined);
console.log("\nUndefined fails:", !undefinedJsonResult.success);

const fnJsonResult = jsonSchema.safeParse(() => {});
console.log("Function fails:", !fnJsonResult.success);

// --- 11. Functions ---
// Use z.function() to define schemas for functions with validated inputs
// and outputs. Use .implement() to create a function that automatically
// validates its arguments and return value.
// Expected output: Function schemas validate arguments and return values at runtime

console.log("\n--- Functions ---");

// z.function() — define a function schema with input/output validation
const addSchema = z.function({
  input: [z.number(), z.number()],
  output: z.number(),
});

// .implement() — create a validated function
const add = addSchema.implement((a, b) => a + b);
console.log("add(2, 3):", add(2, 3));
console.log("add(10, 20):", add(10, 20));

// Invalid arguments are caught
try {
  add("not" as any, "numbers" as any);
} catch (e) {
  console.log("\nInvalid args caught:", e instanceof Error);
}

// Function with no output validation
const greetSchema = z.function({
  input: [z.string()],
});

const greet = greetSchema.implement((name) => `Hello, ${name}!`);
console.log("\nGreet:", greet("Alice"));

// --- 12. Custom ---
// Use z.custom<Type>(validator) to create a schema with a custom validation
// function for any TypeScript type. The validator returns true for valid
// values and false for invalid ones.
// Expected output: Custom schemas validate using the provided function

console.log("\n--- Custom ---");

// z.custom<Type>(validator) — custom validation for any type
type NonEmptyArray<T> = [T, ...T[]];

const nonEmptyArray = z.custom<NonEmptyArray<number>>(
  (val) => Array.isArray(val) && val.length > 0,
);

console.log("Valid non-empty array:", nonEmptyArray.parse([1, 2, 3]));

const emptyResult = nonEmptyArray.safeParse([]);
console.log("Empty array fails:", !emptyResult.success);

const notArrayResult = nonEmptyArray.safeParse("hello");
console.log("Non-array fails:", !notArrayResult.success);

// Custom with a more complex type
interface Point {
  x: number;
  y: number;
}

const pointSchema = z.custom<Point>(
  (val) =>
    typeof val === "object" && val !== null && "x" in val && "y" in val &&
    typeof (val as any).x === "number" && typeof (val as any).y === "number",
);

console.log("\nValid point:", pointSchema.parse({ x: 1, y: 2 }));
const badPoint = pointSchema.safeParse({ x: 1 });
console.log("Missing y fails:", !badPoint.success);

// --- 13. Instanceof ---
// Use z.instanceof(Class) to validate that a value is an instance of a
// specific class. Uses the instanceof operator under the hood.
// Expected output: Only instances of the specified class pass validation

console.log("\n--- Instanceof ---");

// z.instanceof(Class) — validates class instances
class Animal {
  constructor(public name: string) {}
}

class Dog extends Animal {
  bark() {
    return "Woof!";
  }
}

const animalSchema = z.instanceof(Animal);

const dog = new Dog("Rex");
const animal = new Animal("Generic");

console.log("Dog is Animal:", animalSchema.parse(dog));
console.log("Animal is Animal:", animalSchema.parse(animal));

// Plain objects fail even if they have the same shape
const plainResult = animalSchema.safeParse({ name: "Fake" });
console.log("Plain object fails:", !plainResult.success);

// Specific class check
const dogSchema = z.instanceof(Dog);
console.log("\nDog instance passes Dog schema:", dogSchema.parse(dog));
const animalAsDog = dogSchema.safeParse(animal);
console.log("Animal fails Dog schema:", !animalAsDog.success);

// --- 14. Apply ---
// Use .apply(fn) to incorporate an external function into a schema's
// method chain. The function receives the schema and should return a
// new schema. Useful for reusable schema transformations.
// Expected output: .apply() lets you compose schema modifications as reusable functions

console.log("\n--- Apply ---");

// .apply(fn) — incorporate external functions into method chains
// Define reusable schema modifiers
function withMinLength(min: number) {
  return (schema: z.ZodString) => schema.min(min);
}

function withMaxLength(max: number) {
  return (schema: z.ZodString) => schema.max(max);
}

// Use .apply() to chain reusable modifiers
const username = z.string()
  .apply(withMinLength(3))
  .apply(withMaxLength(20));

console.log("Valid username:", username.parse("alice"));

const tooShort = username.safeParse("ab");
console.log("Too short fails:", !tooShort.success);

const tooLong = username.safeParse("a".repeat(21));
console.log("Too long fails:", !tooLong.success);

// Apply with a more complex transformation
function trimmed(schema: z.ZodString) {
  return schema.transform((s) => s.trim());
}

const trimmedString = z.string().apply(trimmed);
console.log("\nTrimmed result:", trimmedString.parse("  hello  "));
