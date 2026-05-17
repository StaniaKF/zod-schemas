// ============================================================
// File: examples/08b-codecs-advanced.ts
// Source: https://zod.dev/codecs
// Description: Advanced codecs — type-safe inputs, async/safe
//   variants, encoding behavior with refinements/defaults/catch,
//   stringbool as codec, and useful codec implementations.
// ============================================================

import { z } from "zod";

console.log("=== Zod Codecs — Advanced Usage & Useful Implementations ===\n");

// --- 1. Type-safe Inputs (.parse vs .decode vs .encode) ---
// A key difference between .parse() and .decode() is type safety:
// - .parse() accepts `unknown` — any value compiles, but may fail at runtime
// - .decode() has a strongly-typed input — passing the wrong type is a TS error
// This makes .decode() safer when you already know the shape of your data.
// Expected output: .parse() with a number compiles but fails at runtime;
// .decode() with a number would be a TypeScript compile error.

const stringToDate = z.codec(z.iso.datetime(), z.date(), {
  decode: (isoString) => new Date(isoString),
  encode: (date) => date.toISOString(),
});

// .parse() accepts `unknown` — this compiles but fails at runtime
try {
  stringToDate.parse(12345);
} catch (error) {
  console.log("1a. .parse(12345) compiles but fails at runtime:");
  console.log("    Error:", (error as z.ZodError).issues[0].message);
}

// .decode() has strongly-typed input — passing a number is a TypeScript error:
// stringToDate.decode(12345);  // TS Error: Argument of type 'number' is not assignable

// .decode() only accepts the correct input type (string)
const result = stringToDate.decode("2024-06-15T12:00:00.000Z");
console.log("1b. .decode() with correct type works:", result);

// --- 2. Async and Safe Variants ---
// Codecs support the full set of async and safe method variants:
// - safeDecode() — returns { success, data } instead of throwing
// - safeEncode() — returns { success, data } instead of throwing
// - decodeAsync() — async forward transformation
// - safeDecodeAsync() — async version of safeDecode
// - encodeAsync() — async backward transformation
// - safeEncodeAsync() — async version of safeEncode
// Expected output: Each variant produces the expected result or error object.

// safeDecode — returns a result object instead of throwing
const safeResult = stringToDate.safeDecode("2024-03-20T08:00:00.000Z");
console.log("\n2a. safeDecode success:", safeResult);

const safeFailure = stringToDate.safeDecode("not-a-date");
console.log("2b. safeDecode failure:", safeFailure);

// safeEncode — returns a result object instead of throwing
const safeEncoded = stringToDate.safeEncode(new Date("2024-03-20T08:00:00.000Z"));
console.log("2c. safeEncode success:", safeEncoded);

// decodeAsync — async forward transformation
const asyncDecoded = await stringToDate.decodeAsync("2024-03-20T08:00:00.000Z");
console.log("\n2d. decodeAsync:", asyncDecoded);

// safeDecodeAsync — async safe forward transformation
const asyncSafeDecoded = await stringToDate.safeDecodeAsync("2024-03-20T08:00:00.000Z");
console.log("2e. safeDecodeAsync:", asyncSafeDecoded);

// encodeAsync — async backward transformation
const asyncEncoded = await stringToDate.encodeAsync(new Date("2024-03-20T08:00:00.000Z"));
console.log("2f. encodeAsync:", asyncEncoded);

// safeEncodeAsync — async safe backward transformation
const asyncSafeEncoded = await stringToDate.safeEncodeAsync(new Date("2024-03-20T08:00:00.000Z"));
console.log("2g. safeEncodeAsync:", asyncSafeEncoded);

// --- 3. Encoding with Refinements ---
// All checks (.refine(), .min(), .max(), etc.) still run during .encode().
// If the output value doesn't pass the output schema's validations,
// encoding will fail.
// Expected output: Encoding a date that fails the refinement throws.

const recentDateCodec = z.codec(
  z.iso.datetime(),
  z.date().refine((d) => d.getFullYear() >= 2020, {
    message: "Date must be 2020 or later",
  }),
  {
    decode: (isoString) => new Date(isoString),
    encode: (date) => date.toISOString(),
  }
);

// Decoding a recent date works
console.log("\n3a. Decode 2024 date:", recentDateCodec.decode("2024-01-01T00:00:00.000Z"));

// Decoding an old date fails the refinement
try {
  recentDateCodec.decode("2019-01-01T00:00:00.000Z");
} catch (error) {
  console.log("3b. Decode old date fails:", (error as z.ZodError).issues[0].message);
}

// Encoding a recent date works
console.log("3c. Encode 2024 date:", recentDateCodec.encode(new Date("2024-01-01T00:00:00.000Z")));

// Encoding an old date ALSO fails — refinements run during encode too!
try {
  recentDateCodec.encode(new Date("2019-06-15T00:00:00.000Z"));
} catch (error) {
  console.log("3d. Encode old date fails (refinements run during encode!):");
  console.log("    Error:", (error as z.ZodError).issues[0].message);
}

// --- 4. Encoding with Defaults/Prefaults (Forward-only) ---
// .default() and .prefault() only apply in the forward direction (decode/parse).
// When encoding, undefined is not a valid input because the output type
// doesn't include undefined — the default is not applied in reverse.
// Expected output: Decoding undefined uses the default; encoding undefined is a TS error.

const withDefault = z.string().default("hello");

// Forward direction: default applies
console.log("\n4a. Decode undefined (uses default):", withDefault.decode(undefined));
console.log("4b. Decode 'world':", withDefault.decode("world"));

// Backward direction: default does NOT apply
console.log("4c. Encode 'test':", withDefault.encode("test"));

// This would be a TypeScript error:
// withDefault.encode(undefined);  // TS Error: Argument of type 'undefined' is not assignable
console.log("4d. Note: encode(undefined) is a TypeScript error — defaults only apply forward");

// --- 5. Encoding with .catch() (Forward-only) ---
// .catch() only applies in the forward direction. During encoding, if the data
// is invalid, it throws an error instead of using the catch value.
// Expected output: Parsing invalid data uses the catch value; encoding is type-safe.

const withCatch = z.string().catch("fallback");

// Forward direction: catch applies on invalid input
console.log("\n5a. Parse valid 'hello':", withCatch.parse("hello"));
console.log("5b. Parse invalid 12345 (uses catch):", withCatch.parse(12345));

// Backward direction: catch does NOT apply
console.log("5c. Encode valid 'test':", withCatch.encode("test"));

// Encoding invalid data throws instead of using catch value
// Note: encode() is strongly typed so passing a non-string is a TS error
console.log("5d. Note: .catch() only applies in the forward direction (parse/decode)");
console.log("    During encode, invalid data throws instead of using the catch value");

// --- 6. Stringbool as a Codec ---
// z.stringbool() is internally implemented as a codec. It converts string
// representations of booleans to actual booleans and back.
// - Decode: "true" → true, "false" → false
// - Encode: true → "true", false → "false"
// Custom truthy/falsy values affect the encode output — the first element
// of the truthy/falsy array is used as the encoded string.
// Expected output: Stringbool decodes and encodes boolean strings bidirectionally.

const boolCodec = z.stringbool();

// Decode: string → boolean
console.log("\n6a. Decode 'true':", boolCodec.decode("true"));
console.log("6b. Decode 'false':", boolCodec.decode("false"));

// Encode: boolean → string
console.log("6c. Encode true:", boolCodec.encode(true));
console.log("6d. Encode false:", boolCodec.encode(false));

// Custom truthy/falsy values — first element is used for encode output
const customBool = z.stringbool({
  truthy: ["yes", "y", "1"],
  falsy: ["no", "n", "0"],
});

// Decode: any truthy/falsy value works
console.log("\n6e. Custom decode 'yes':", customBool.decode("yes"));
console.log("6f. Custom decode 'y':", customBool.decode("y"));
console.log("6g. Custom decode '1':", customBool.decode("1"));
console.log("6h. Custom decode 'no':", customBool.decode("no"));

// Encode: uses the FIRST element of truthy/falsy arrays
console.log("6i. Custom encode true:", customBool.encode(true));   // "yes" (first truthy)
console.log("6j. Custom encode false:", customBool.encode(false)); // "no" (first falsy)

// --- 7. Useful Codecs: stringToInt, stringToBigInt, numberToBigInt ---
// Practical codec implementations for numeric type conversions.
// Expected output: Bidirectional conversions between strings/numbers and int/BigInt.

// stringToInt — converts integer strings to numbers using parseInt()
const stringToInt = z.codec(z.string().regex(z.regexes.integer), z.int(), {
  decode: (str) => parseInt(str),
  encode: (num) => num.toString(),
});

console.log("\n7a. stringToInt decode '42':", stringToInt.decode("42"));
console.log("7b. stringToInt decode '-100':", stringToInt.decode("-100"));
console.log("7c. stringToInt decode '0':", stringToInt.decode("0"));
console.log("7d. stringToInt encode 42:", stringToInt.encode(42));
console.log("7e. stringToInt encode -100:", stringToInt.encode(-100));

// Invalid input fails
try {
  stringToInt.decode("3.14");
} catch (error) {
  console.log("7f. stringToInt decode '3.14' fails:", (error as z.ZodError).issues[0].message);
}

// stringToBigInt — converts string representations to BigInt values
const stringToBigInt = z.codec(z.string(), z.bigint(), {
  decode: (str) => BigInt(str),
  encode: (big) => big.toString(),
});

console.log("\n7g. stringToBigInt decode '123':", stringToBigInt.decode("123"));
console.log("7h. stringToBigInt decode large:", stringToBigInt.decode("9007199254740993"));
console.log("7i. stringToBigInt encode 123n:", stringToBigInt.encode(123n));
console.log("7j. stringToBigInt encode large:", stringToBigInt.encode(9007199254740993n));

// numberToBigInt — converts safe integers to BigInt values
const numberToBigInt = z.codec(z.int(), z.bigint(), {
  decode: (num) => BigInt(num),
  encode: (big) => Number(big),
});

console.log("\n7k. numberToBigInt decode 42:", numberToBigInt.decode(42));
console.log("7l. numberToBigInt decode 1000000:", numberToBigInt.decode(1000000));
console.log("7m. numberToBigInt encode 42n:", numberToBigInt.encode(42n));
console.log("7n. numberToBigInt encode 1000000n:", numberToBigInt.encode(1000000n));

// Non-integer input fails
try {
  numberToBigInt.decode(3.14);
} catch (error) {
  console.log("7o. numberToBigInt decode 3.14 fails:", (error as z.ZodError).issues[0].message);
}

// --- 8. Useful Codecs: epochSecondsToDate, epochMillisToDate ---
// Converts Unix epoch timestamps to JavaScript Date objects.
// Expected output: Bidirectional conversions between epoch numbers and Dates.

// epochSecondsToDate — epoch seconds ↔ Date
const epochSecondsToDate = z.codec(z.int().min(0), z.date(), {
  decode: (s) => new Date(s * 1000),
  encode: (d) => Math.floor(d.getTime() / 1000),
});

const epochDate = epochSecondsToDate.decode(1700000000);
console.log("\n8a. epochSecondsToDate decode 1700000000:", epochDate);
console.log("8b. Year:", epochDate.getFullYear());

const epochSeconds = epochSecondsToDate.encode(new Date("2024-01-01T00:00:00.000Z"));
console.log("8c. epochSecondsToDate encode 2024-01-01:", epochSeconds);

// Negative values fail
try {
  epochSecondsToDate.decode(-1);
} catch (error) {
  console.log("8d. epochSecondsToDate decode -1 fails:", (error as z.ZodError).issues[0].message);
}

// epochMillisToDate — epoch milliseconds ↔ Date
const epochMillisToDate = z.codec(z.int().min(0), z.date(), {
  decode: (ms) => new Date(ms),
  encode: (d) => d.getTime(),
});

const millisDate = epochMillisToDate.decode(1700000000000);
console.log("\n8e. epochMillisToDate decode 1700000000000:", millisDate);

const epochMillis = epochMillisToDate.encode(new Date("2024-01-01T00:00:00.000Z"));
console.log("8f. epochMillisToDate encode 2024-01-01:", epochMillis);

// Round-trip
const originalEpoch = 1700000000000;
const roundTripEpoch = epochMillisToDate.encode(epochMillisToDate.decode(originalEpoch));
console.log("8g. Round-trip 1700000000000:", roundTripEpoch);
console.log("8h. Round-trip matches:", originalEpoch === roundTripEpoch);

// --- 9. Useful Codec: json(schema) Generic Factory ---
// A generic JSON codec that parses JSON strings into validated objects.
// Uses ctx.issues to report parse errors as Zod validation issues.
// Expected output: Decoding a JSON string produces a validated object;
// encoding an object produces a JSON string.

function json<T extends z.ZodType>(schema: T) {
  return z.codec(z.string(), schema, {
    decode: (str, ctx) => {
      try {
        return JSON.parse(str);
      } catch (e) {
        ctx.issues.push({
          code: "custom",
          message: `Invalid JSON: ${(e as Error).message}`,
          input: str,
          path: [],
        });
        return undefined as any;
      }
    },
    encode: (obj) => JSON.stringify(obj),
  });
}

// Create a JSON codec for a specific schema
const userJsonCodec = json(z.object({
  name: z.string(),
  age: z.number(),
}));

// Decode: JSON string → validated object
const user = userJsonCodec.decode('{"name": "Alice", "age": 30}');
console.log("\n9a. Decode JSON:", user);

// Encode: object → JSON string
const jsonStr = userJsonCodec.encode({ name: "Bob", age: 25 });
console.log("9b. Encode to JSON:", jsonStr);

// Invalid JSON fails with ctx.issues
try {
  userJsonCodec.decode("not valid json");
} catch (error) {
  console.log("9c. Invalid JSON error:", (error as z.ZodError).issues[0].message);
}

// Valid JSON but wrong shape fails schema validation
try {
  userJsonCodec.decode('{"name": "Alice"}');
} catch (error) {
  console.log("9d. Missing field error:", (error as z.ZodError).issues[0].message);
}

// --- 10. Useful Codecs: utf8ToBytes, base64ToBytes, stringToURL, uriComponent ---
// Additional practical codec implementations for common conversions.
// Expected output: Bidirectional conversions for bytes, URLs, and URI components.

// utf8ToBytes — converts UTF-8 strings to Uint8Array
const encoder = new TextEncoder();
const decoder = new TextDecoder();

const utf8ToBytes = z.codec(z.string(), z.instanceof(Uint8Array), {
  decode: (str) => encoder.encode(str),
  encode: (bytes) => decoder.decode(bytes),
});

const bytes = utf8ToBytes.decode("Hello, World!");
console.log("\n10a. utf8ToBytes decode 'Hello, World!':", bytes);
console.log("10b. Is Uint8Array?", bytes instanceof Uint8Array);
console.log("10c. Byte length:", bytes.length);

const str = utf8ToBytes.encode(new Uint8Array([72, 101, 108, 108, 111]));
console.log("10d. utf8ToBytes encode [72,101,108,108,111]:", str);

// Round-trip with unicode
const unicodeBytes = utf8ToBytes.decode("Héllo 🌍");
const unicodeStr = utf8ToBytes.encode(unicodeBytes);
console.log("10e. Round-trip 'Héllo 🌍':", unicodeStr);

// base64ToBytes — converts base64 strings to Uint8Array
const base64ToBytes = z.codec(z.base64(), z.instanceof(Uint8Array), {
  decode: (str) => z.util.base64ToUint8Array(str),
  encode: (bytes) => z.util.uint8ArrayToBase64(bytes),
});

const decodedBytes = base64ToBytes.decode("SGVsbG8gV29ybGQ="); // "Hello World" in base64
console.log("\n10f. base64ToBytes decode 'SGVsbG8gV29ybGQ=':", decodedBytes);
console.log("10g. As string:", new TextDecoder().decode(decodedBytes));

const encodedBase64 = base64ToBytes.encode(new TextEncoder().encode("Hello World"));
console.log("10h. base64ToBytes encode 'Hello World' bytes:", encodedBase64);

// Round-trip
const originalB64 = "AQIDBA=="; // [1, 2, 3, 4]
const roundTripB64 = base64ToBytes.encode(base64ToBytes.decode(originalB64));
console.log("10i. Round-trip 'AQIDBA==':", roundTripB64);
console.log("10j. Matches:", originalB64 === roundTripB64);

// stringToURL — converts URL strings to URL objects
const stringToURL = z.codec(z.url(), z.instanceof(URL), {
  decode: (s) => new URL(s),
  encode: (u) => u.href,
});

const url = stringToURL.decode("https://example.com/path?query=value#hash");
console.log("\n10k. stringToURL decode:", url);
console.log("10l. Is URL?", url instanceof URL);
console.log("10m. Hostname:", url.hostname);
console.log("10n. Pathname:", url.pathname);
console.log("10o. Search:", url.search);

const urlStr = stringToURL.encode(new URL("https://zod.dev/codecs"));
console.log("10p. stringToURL encode:", urlStr);

// Invalid URL fails
try {
  stringToURL.decode("not-a-url");
} catch (error) {
  console.log("10q. Invalid URL error:", (error as z.ZodError).issues[0].message);
}

// uriComponent — encodes/decodes URI components
const uriComponent = z.codec(z.string(), z.string(), {
  decode: (str) => decodeURIComponent(str),
  encode: (str) => encodeURIComponent(str),
});

console.log("\n10r. uriComponent decode 'hello%20world':", uriComponent.decode("hello%20world"));
console.log("10s. uriComponent decode 'foo%26bar%3Dbaz':", uriComponent.decode("foo%26bar%3Dbaz"));
console.log("10t. uriComponent decode '%C3%A9l%C3%A8ve':", uriComponent.decode("%C3%A9l%C3%A8ve"));

console.log("10u. uriComponent encode 'hello world':", uriComponent.encode("hello world"));
console.log("10v. uriComponent encode 'foo&bar=baz':", uriComponent.encode("foo&bar=baz"));
console.log("10w. uriComponent encode 'élève':", uriComponent.encode("élève"));

// Round-trip
const originalUri = "special chars: @#$%^&*()";
const roundTripUri = uriComponent.decode(uriComponent.encode(originalUri));
console.log("10x. Round-trip:", roundTripUri);
console.log("10y. Matches:", originalUri === roundTripUri);

console.log("\n=== End of Advanced Codecs Examples ===");
