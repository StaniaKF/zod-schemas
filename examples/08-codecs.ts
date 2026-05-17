// ============================================================
// File: examples/08-codecs.ts
// Source: https://zod.dev/codecs
// Description: Codecs in Zod - bidirectional transformations
//   with z.codec(), decode/encode operations, z.invertCodec(),
//   codec composability, useful codec implementations, and how
//   codecs differ from unidirectional .transform().
// ============================================================

import { z } from "zod";

console.log("=== Zod Codecs ===\n");

// --- 1. z.codec() — Bidirectional Transformations ---
// A codec defines a bidirectional transformation between two schemas.
// It takes an input schema, an output schema, and an object with
// decode (forward: Input → Output) and encode (backward: Output → Input)
// functions.
// Expected output: a codec that converts ISO datetime strings to Date objects

const stringToDate = z.codec(
  z.iso.datetime(),  // input schema: ISO date string
  z.date(),          // output schema: Date object
  {
    decode: (isoString) => new Date(isoString), // ISO string → Date
    encode: (date) => date.toISOString(),       // Date → ISO string
  }
);

console.log("1a. Codec created: stringToDate");
console.log("1b. Type of stringToDate:", typeof stringToDate.decode);

// --- 2. .decode() and .encode() — Forward and Backward ---
// .decode() performs the forward transformation (Input → Output).
// .encode() performs the backward transformation (Output → Input).
// Unlike .parse() which accepts `unknown`, decode/encode have
// strongly-typed inputs for compile-time safety.
// Expected output: decode converts string to Date, encode converts Date to string

const decoded = stringToDate.decode("2024-01-15T10:30:00.000Z");
console.log("\n2a. decode('2024-01-15T10:30:00.000Z'):", decoded);
console.log("2b. decoded is Date:", decoded instanceof Date);

const encoded = stringToDate.encode(new Date("2024-01-15T10:30:00.000Z"));
console.log("2c. encode(new Date('2024-01-15T10:30:00.000Z')):", encoded);
console.log("2d. encoded is string:", typeof encoded === "string");

// .parse() also works but accepts `unknown` (less type-safe)
const parsed = stringToDate.parse("2024-06-01T00:00:00.000Z");
console.log("2e. parse('2024-06-01T00:00:00.000Z'):", parsed);

// --- 3. z.invertCodec() — Deriving the Reverse Codec ---
// z.invertCodec() creates a new codec that swaps the input/output
// schemas and swaps the decode/encode transforms. This gives you
// the reverse direction without rewriting the logic.
// Expected output: inverted codec decodes Date to string and encodes string to Date

const dateToString = z.invertCodec(stringToDate);

const invertDecoded = dateToString.decode(new Date("2024-01-15T10:30:00.000Z"));
console.log("\n3a. invertCodec decode(Date):", invertDecoded);
console.log("3b. invertDecoded is string:", typeof invertDecoded === "string");

const invertEncoded = dateToString.encode("2024-01-15T10:30:00.000Z");
console.log("3c. invertCodec encode(string):", invertEncoded);
console.log("3d. invertEncoded is Date:", invertEncoded instanceof Date);

// --- 4. Codec Composability — Nesting Codecs in Object Schemas ---
// Codecs are schemas like any other — you can nest them inside
// z.object(), arrays, pipes, etc. When you decode/encode the parent
// schema, nested codecs are applied automatically.
// Expected output: object schema with codec fields decodes/encodes correctly

const eventSchema = z.object({
  name: z.string(),
  startDate: stringToDate,
  endDate: stringToDate,
});

const eventDecoded = eventSchema.decode({
  name: "Conference",
  startDate: "2024-06-01T09:00:00.000Z",
  endDate: "2024-06-01T17:00:00.000Z",
});
console.log("\n4a. Object decode - name:", eventDecoded.name);
console.log("4b. Object decode - startDate is Date:", eventDecoded.startDate instanceof Date);
console.log("4c. Object decode - startDate:", eventDecoded.startDate);

const eventEncoded = eventSchema.encode({
  name: "Conference",
  startDate: new Date("2024-06-01T09:00:00.000Z"),
  endDate: new Date("2024-06-01T17:00:00.000Z"),
});
console.log("4d. Object encode - startDate is string:", typeof eventEncoded.startDate === "string");
console.log("4e. Object encode - startDate:", eventEncoded.startDate);

// --- 5. Useful Codec Implementations ---
// Below are practical codec implementations commonly needed in
// real applications. These demonstrate the pattern of converting
// between serialization-friendly formats and richer JS types.

// --- 5a. stringToNumber Codec ---
// Converts string representations of numbers to JavaScript number type.
// Expected output: "42.5" decodes to 42.5, 42.5 encodes to "42.5"

const stringToNumber = z.codec(z.string(), z.number(), {
  decode: (str) => Number.parseFloat(str),
  encode: (num) => num.toString(),
});

console.log("\n5a. stringToNumber decode('42.5'):", stringToNumber.decode("42.5"));
console.log("5b. stringToNumber encode(42.5):", stringToNumber.encode(42.5));
console.log("5c. stringToNumber decode('0'):", stringToNumber.decode("0"));
console.log("5d. stringToNumber encode(100):", stringToNumber.encode(100));

// --- 5b. isoDatetimeToDate Codec ---
// Converts ISO datetime strings to JavaScript Date objects.
// This is the most common codec for handling dates across network boundaries.
// Expected output: ISO string decodes to Date, Date encodes to ISO string

const isoDatetimeToDate = z.codec(z.iso.datetime(), z.date(), {
  decode: (isoString) => new Date(isoString),
  encode: (date) => date.toISOString(),
});

console.log("\n5e. isoDatetimeToDate decode:", isoDatetimeToDate.decode("2024-01-15T10:30:00.000Z"));
console.log("5f. isoDatetimeToDate encode:", isoDatetimeToDate.encode(new Date("2024-01-15T00:00:00.000Z")));

// --- 6. .transform() vs Codecs — Unidirectional vs Bidirectional ---
// .transform() creates a unidirectional transformation. It only works
// in the forward direction (decode/parse). Attempting to .encode() a
// schema that contains a .transform() will throw a runtime error
// (not a ZodError). Codecs solve this by providing both directions.
// Expected output: transform works for parse/decode but throws on encode

const transformSchema = z.string().transform((val) => val.length);

console.log("\n6a. transform parse('hello'):", transformSchema.parse("hello"));
// => 5

console.log("6b. transform decode('hello'):", transformSchema.decode("hello"));
// => 5

// Attempting to encode a transform throws a runtime error
console.log("6c. Attempting encode on a transform schema...");
try {
  transformSchema.encode(5);
} catch (error) {
  console.log("6d. encode() error:", (error as Error).message);
  // => Error about unidirectional transform during encode
}

// Compare: a codec handles both directions gracefully
const stringLengthCodec = z.codec(z.string(), z.number(), {
  decode: (str) => str.length,
  encode: (num) => "x".repeat(num),
});

console.log("6e. Codec decode('hello'):", stringLengthCodec.decode("hello"));
console.log("6f. Codec encode(5):", stringLengthCodec.encode(5));
// Both directions work without errors!

console.log("\n=== End of Codecs Examples ===");
