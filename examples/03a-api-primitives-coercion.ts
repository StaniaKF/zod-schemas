// ============================================================
// File: examples/03a-api-primitives-coercion.ts
// Source: https://zod.dev/api
// Description: Zod API — Primitives, Coercion, Literals &
//   Stringbools. Covers primitive schemas for basic JS types,
//   coercion for automatic type conversion, literals for exact
//   value matching, and stringbools for parsing boolean strings.
// ============================================================

import { z } from "zod";

console.log("=== Zod API — Primitives, Coercion, Literals & Stringbools ===\n");

// --- 1. Primitive Schemas ---
// Zod provides schema constructors for every JavaScript primitive type.
// Each validates that the input matches the expected type exactly.
// Expected output: each primitive parsed and logged successfully

console.log("--- Primitive Schemas ---");

// z.string — validates strings
const strResult = z.string().parse("hello");
console.log("z.string():", strResult);

// z.number — validates numbers
const numResult = z.number().parse(42);
console.log("z.number():", numResult);

// z.bigint — validates bigints
const bigintResult = z.bigint().parse(9007199254740991n);
console.log("z.bigint():", bigintResult);

// z.boolean — validates booleans
const boolResult = z.boolean().parse(true);
console.log("z.boolean():", boolResult);

// z.symbol — validates symbols
const sym = Symbol("mySymbol");
const symResult = z.symbol().parse(sym);
console.log("z.symbol():", symResult);

// z.undefined — validates undefined
const undefResult = z.undefined().parse(undefined);
console.log("z.undefined():", undefResult);

// z.null — validates null
const nullResult = z.null().parse(null);
console.log("z.null():", nullResult);

// --- Primitive Validation Failures ---
// When a primitive schema receives the wrong type, parsing fails.
// Using safeParse lets us inspect the error without throwing.
// Expected output: failed results showing type mismatch errors

console.log("\n--- Primitive Validation Failures ---");

// Passing a string where a number is expected
const numCheck = z.number().safeParse("not a number");
if (!numCheck.success) {
  console.log("z.number() with string:", numCheck.error.issues);
}

// Passing a number where a boolean is expected
const boolCheck = z.boolean().safeParse(1);
if (!boolCheck.success) {
  console.log("z.boolean() with number:", boolCheck.error.issues);
}

// --- 2. Coercion ---
// z.coerce provides schemas that automatically convert input values
// to the target type before validation. Under the hood, coercion uses
// JavaScript's built-in type constructors (String(), Number(), Boolean(), BigInt()).
// Useful for form data, query parameters, or other string-based inputs.
// Expected output: various input types coerced to the target type

console.log("\n--- Coercion: z.coerce.string() ---");

// z.coerce.string() — converts any value to string using String()
console.log("coerce.string(42):", z.coerce.string().parse(42));
console.log("coerce.string(true):", z.coerce.string().parse(true));
console.log("coerce.string(null):", z.coerce.string().parse(null));
console.log("coerce.string(undefined):", z.coerce.string().parse(undefined));

// --- Coercion: z.coerce.number() ---
// Uses Number() to convert the input. Strings representing numbers are
// converted, but non-numeric strings become NaN which fails validation.
// Expected output: successful coercion of numeric strings, failure for non-numeric

console.log("\n--- Coercion: z.coerce.number() ---");

console.log("coerce.number('42'):", z.coerce.number().parse("42"));
console.log("coerce.number('3.14'):", z.coerce.number().parse("3.14"));
console.log("coerce.number(true):", z.coerce.number().parse(true));
console.log("coerce.number(null):", z.coerce.number().parse(null));

// Failure — "abc" coerces to NaN which is not a valid number
const coerceNumCheck = z.coerce.number().safeParse("abc");
if (!coerceNumCheck.success) {
  console.log("coerce.number('abc') failure:", coerceNumCheck.error.issues);
}

// --- Coercion: z.coerce.boolean() ---
// Uses Boolean() to convert the input. Follows JavaScript's truthy/falsy rules:
// empty strings, 0, null, and undefined become false; everything else becomes true.
// Expected output: various values coerced to boolean

console.log("\n--- Coercion: z.coerce.boolean() ---");

console.log("coerce.boolean('true'):", z.coerce.boolean().parse("true"));
console.log("coerce.boolean('false'):", z.coerce.boolean().parse("false")); // Note: non-empty string is truthy!
console.log("coerce.boolean(''):", z.coerce.boolean().parse(""));
console.log("coerce.boolean(1):", z.coerce.boolean().parse(1));
console.log("coerce.boolean(0):", z.coerce.boolean().parse(0));
console.log("coerce.boolean(null):", z.coerce.boolean().parse(null));

// --- Coercion: z.coerce.bigint() ---
// Uses BigInt() to convert the input. Strings representing integers and
// numbers can be coerced, but non-integer values will fail.
// Expected output: successful coercion of integer strings, failure for non-integer

console.log("\n--- Coercion: z.coerce.bigint() ---");

console.log("coerce.bigint('123'):", z.coerce.bigint().parse("123"));
console.log("coerce.bigint(456):", z.coerce.bigint().parse(456));

// Failure — "3.14" cannot be converted to BigInt
const coerceBigintCheck = z.coerce.bigint().safeParse("3.14");
if (!coerceBigintCheck.success) {
  console.log("coerce.bigint('3.14') failure:", coerceBigintCheck.error.issues);
}

// --- Coercion: Generic Parameter ---
// By default, coercion schemas accept unknown input. You can narrow the
// accepted input type using a generic parameter for better type safety.
// Expected output: a coercion schema that only accepts string input at the type level

console.log("\n--- Coercion: Generic Parameter ---");

// Restrict coerce.number to only accept string input
const stringToNumber = z.coerce.number<string>();

// This works — string input
console.log("stringToNumber('99'):", stringToNumber.parse("99"));

// At the type level, passing a number would be a type error:
// stringToNumber.parse(42); // TypeScript error: Argument of type 'number' is not assignable
// But at runtime it still works if you bypass the type system:
console.log("stringToNumber(42 as any):", stringToNumber.parse(42 as any));

// --- 3. Literals ---
// z.literal() creates a schema that accepts only a specific exact value.
// Supported literal types: strings, numbers, bigints, and booleans.
// Expected output: literal schemas that accept only their exact value

console.log("\n--- Literals ---");

// String literal
const tuna = z.literal("tuna");
console.log("z.literal('tuna'):", tuna.parse("tuna"));

// Number literal
const twelve = z.literal(12);
console.log("z.literal(12):", twelve.parse(12));

// BigInt literal
const bigTwo = z.literal(2n);
console.log("z.literal(2n):", bigTwo.parse(2n));

// Boolean literal
const trueSchema = z.literal(true);
console.log("z.literal(true):", trueSchema.parse(true));

// Failure — wrong literal value
const litCheck = tuna.safeParse("salmon");
if (!litCheck.success) {
  console.log("literal('tuna') with 'salmon':", litCheck.error.issues);
}

// --- Literal Equivalents: z.null, z.undefined, z.void ---
// These are effectively literal schemas for their respective values.
// z.void() accepts undefined (useful for function return types).
// Expected output: these schemas parse their specific values

console.log("\n--- Literal Equivalents: z.null, z.undefined, z.void ---");

// z.null() is equivalent to z.literal(null)
console.log("z.null():", z.null().parse(null));

// z.undefined() is equivalent to z.literal(undefined)
console.log("z.undefined():", z.undefined().parse(undefined));

// z.void() accepts undefined (useful for function return types)
console.log("z.void():", z.void().parse(undefined));

// --- Multiple Literal Values ---
// Pass an array to z.literal() to accept any one of those exact values.
// A convenient alternative to z.union([z.literal(...), z.literal(...)]).
// Expected output: a literal schema that accepts any of the specified values

console.log("\n--- Multiple Literal Values ---");

const Color = z.literal(["red", "green", "blue"]);

console.log("literal(['red','green','blue']) with 'red':", Color.parse("red"));
console.log("literal(['red','green','blue']) with 'blue':", Color.parse("blue"));

// Failure — value not in the list
const colorCheck = Color.safeParse("yellow");
if (!colorCheck.success) {
  console.log("literal color failure ('yellow'):", colorCheck.error.issues);
}

// --- Extracting Literal Values with .values ---
// Literal schemas expose a .values property that returns the accepted value(s).
// For single-value literals it returns the value; for multi-value it returns the array.
// Expected output: the literal values extracted from each schema

console.log("\n--- Extracting Literal Values with .values ---");

const tunaSchema = z.literal("tuna");
console.log("tuna.values:", tunaSchema.values);

const multiLiteral = z.literal(["red", "green", "blue"]);
console.log("multiLiteral.values:", multiLiteral.values);

// --- 4. Stringbools ---
// z.stringbool() parses common string representations of booleans into
// actual true/false values. Useful for environment variables, form data,
// and query parameters where booleans arrive as strings.
//
// Default truthy: "true", "1", "yes", "on", "y", "enabled"
// Default falsy: "false", "0", "no", "off", "n", "disabled"
// Expected output: string boolean values parsed to actual booleans

console.log("\n--- Stringbools ---");

const boolStr = z.stringbool();

// Truthy values
console.log("stringbool('true'):", boolStr.parse("true"));
console.log("stringbool('1'):", boolStr.parse("1"));
console.log("stringbool('yes'):", boolStr.parse("yes"));
console.log("stringbool('on'):", boolStr.parse("on"));

// Falsy values
console.log("stringbool('false'):", boolStr.parse("false"));
console.log("stringbool('0'):", boolStr.parse("0"));
console.log("stringbool('no'):", boolStr.parse("no"));
console.log("stringbool('off'):", boolStr.parse("off"));

// Failure — unrecognized string
const sbCheck = boolStr.safeParse("maybe");
if (!sbCheck.success) {
  console.log("stringbool('maybe') failure:", sbCheck.error.issues);
}

// --- Stringbools: Custom Truthy/Falsy Values ---
// Provide custom arrays of truthy and falsy strings to match your
// application's conventions.
// Expected output: a custom stringbool schema with domain-specific values

console.log("\n--- Stringbools: Custom Truthy/Falsy Values ---");

const customBool = z.stringbool({
  truthy: ["enabled", "active", "y"],
  falsy: ["disabled", "inactive", "n"],
});

console.log("custom stringbool('enabled'):", customBool.parse("enabled"));
console.log("custom stringbool('active'):", customBool.parse("active"));
console.log("custom stringbool('y'):", customBool.parse("y"));
console.log("custom stringbool('disabled'):", customBool.parse("disabled"));
console.log("custom stringbool('inactive'):", customBool.parse("inactive"));
console.log("custom stringbool('n'):", customBool.parse("n"));

// Default values no longer work with custom config
const customCheck = customBool.safeParse("true");
if (!customCheck.success) {
  console.log("custom stringbool('true') failure:", customCheck.error.issues);
}

// --- Stringbools: Case Sensitivity ---
// z.stringbool() is case-insensitive by default — "TRUE", "True", and
// "true" all parse to true. Applies to both default and custom values.
// Expected output: various casings all parse correctly

console.log("\n--- Stringbools: Case Sensitivity ---");

const ciBool = z.stringbool();
console.log("stringbool('TRUE'):", ciBool.parse("TRUE"));
console.log("stringbool('True'):", ciBool.parse("True"));
console.log("stringbool('YES'):", ciBool.parse("YES"));
console.log("stringbool('False'):", ciBool.parse("False"));
console.log("stringbool('NO'):", ciBool.parse("NO"));

// Custom values are also case-insensitive
const customCI = z.stringbool({
  truthy: ["enabled"],
  falsy: ["disabled"],
});
console.log("custom stringbool('ENABLED'):", customCI.parse("ENABLED"));
console.log("custom stringbool('Disabled'):", customCI.parse("Disabled"));
