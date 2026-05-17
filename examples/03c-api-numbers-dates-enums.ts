// ============================================================
// File: examples/03c-api-numbers-dates-enums.ts
// Source: https://zod.dev/api
// Description: Zod API — Numbers, Dates & Enums. Covers numeric
//   schemas (numbers, integers, bigints), booleans, dates, and
//   enums from the Zod API.
// ============================================================

import { z } from "zod";

console.log("=== Zod API — Numbers, Dates & Enums ===\n");

// --- 1. Numbers ---
// z.number() validates that the input is a finite, non-NaN number.
// By default it rejects NaN and Infinity.
// Expected output: valid numbers parse; NaN and Infinity are rejected

console.log("--- Numbers ---");

console.log("z.number().parse(42):", z.number().parse(42));
console.log("z.number().parse(3.14):", z.number().parse(3.14));

// NaN is rejected by default
const nanResult = z.number().safeParse(NaN);
console.log("NaN rejected:", !nanResult.success);
if (!nanResult.success) console.log("NaN error:", nanResult.error.issues[0].message);

// Infinity is rejected by default
const infResult = z.number().safeParse(Infinity);
console.log("Infinity rejected:", !infResult.success);
if (!infResult.success) console.log("Infinity error:", infResult.error.issues[0].message);

// --- 2. Number Constraints ---
// .gt(n) — greater than (exclusive)
// .gte(n) / .min(n) — greater than or equal (inclusive)
// .lt(n) — less than (exclusive)
// .lte(n) / .max(n) — less than or equal (inclusive)
// Expected output: values within bounds pass; values outside bounds fail

console.log("\n--- Number Constraints ---");

// .gt() — greater than (exclusive)
const gtSchema = z.number().gt(5);
console.log("gt(5).parse(6):", gtSchema.parse(6));
const gtFail = gtSchema.safeParse(5);
console.log("gt(5) rejects 5:", !gtFail.success);

// .gte() / .min() — greater than or equal (inclusive)
const gteSchema = z.number().gte(5);
console.log("gte(5).parse(5):", gteSchema.parse(5));
console.log("min(5).parse(5):", z.number().min(5).parse(5));

// .lt() — less than (exclusive)
const ltSchema = z.number().lt(10);
console.log("lt(10).parse(9):", ltSchema.parse(9));
const ltFail = ltSchema.safeParse(10);
console.log("lt(10) rejects 10:", !ltFail.success);

// .lte() / .max() — less than or equal (inclusive)
const lteSchema = z.number().lte(10);
console.log("lte(10).parse(10):", lteSchema.parse(10));
console.log("max(10).parse(10):", z.number().max(10).parse(10));

// --- 3. Sign Constraints & multipleOf ---
// .positive() — must be > 0
// .nonnegative() — must be >= 0
// .negative() — must be < 0
// .nonpositive() — must be <= 0
// .multipleOf(n) / .step(n) — must be divisible by n
// Expected output: each constraint validates correctly

console.log("\n--- Sign Constraints & multipleOf ---");

// .positive() — must be > 0
console.log("positive().parse(1):", z.number().positive().parse(1));
console.log("positive() rejects 0:", !z.number().positive().safeParse(0).success);

// .nonnegative() — must be >= 0
console.log("nonnegative().parse(0):", z.number().nonnegative().parse(0));
console.log("nonnegative() rejects -1:", !z.number().nonnegative().safeParse(-1).success);

// .negative() — must be < 0
console.log("negative().parse(-5):", z.number().negative().parse(-5));
console.log("negative() rejects 0:", !z.number().negative().safeParse(0).success);

// .nonpositive() — must be <= 0
console.log("nonpositive().parse(0):", z.number().nonpositive().parse(0));
console.log("nonpositive() rejects 1:", !z.number().nonpositive().safeParse(1).success);

// .multipleOf() / .step()
console.log("multipleOf(3).parse(9):", z.number().multipleOf(3).parse(9));
console.log("step(0.5).parse(2.5):", z.number().step(0.5).parse(2.5));
console.log("multipleOf(3) rejects 7:", !z.number().multipleOf(3).safeParse(7).success);

// --- 4. z.nan() ---
// z.nan() validates that the input is exactly NaN.
// This is the opposite of z.number() which rejects NaN.
// Expected output: NaN passes; regular numbers are rejected

console.log("\n--- z.nan() ---");

console.log("z.nan().parse(NaN):", z.nan().parse(NaN));

const nanCheck = z.nan().safeParse(42);
console.log("z.nan() rejects 42:", !nanCheck.success);
if (!nanCheck.success) console.log("Error:", nanCheck.error.issues[0].message);

// --- 5. Integers ---
// z.int() validates safe integers (Number.MIN_SAFE_INTEGER to MAX_SAFE_INTEGER).
// z.int32() constrains to 32-bit signed integer range (-2147483648 to 2147483647).
// Expected output: valid integers pass; floats and out-of-range values are rejected

console.log("\n--- Integers ---");

console.log("z.int().parse(42):", z.int().parse(42));
console.log("z.int().parse(-100):", z.int().parse(-100));

// Floats are rejected
const floatResult = z.int().safeParse(3.14);
console.log("z.int() rejects 3.14:", !floatResult.success);
if (!floatResult.success) console.log("Float error:", floatResult.error.issues[0].message);

// z.int32() — 32-bit signed integer range
console.log("z.int32().parse(2147483647):", z.int32().parse(2147483647));
console.log("z.int32().parse(-2147483648):", z.int32().parse(-2147483648));

// Out of int32 range
const int32Fail = z.int32().safeParse(2147483648);
console.log("z.int32() rejects 2147483648:", !int32Fail.success);
if (!int32Fail.success) console.log("Int32 error:", int32Fail.error.issues[0].message);

// --- 6. BigInts ---
// z.bigint() validates BigInt values. Supports the same constraint
// methods as numbers: gt, gte/min, lt, lte/max, positive, nonnegative,
// negative, nonpositive, multipleOf/step.
// Expected output: BigInt values parse correctly with constraints

console.log("\n--- BigInts ---");

console.log("z.bigint().parse(100n):", z.bigint().parse(100n));

// Regular numbers are rejected
const bigintFail = z.bigint().safeParse(42);
console.log("z.bigint() rejects 42:", !bigintFail.success);

// BigInt constraints
const bigGt = z.bigint().gt(5n);
console.log("bigint.gt(5n).parse(10n):", bigGt.parse(10n));
console.log("bigint.gt(5n) rejects 5n:", !bigGt.safeParse(5n).success);

// .gte() / .min() and .lte() / .max()
console.log("bigint.gte(0n).parse(0n):", z.bigint().gte(0n).parse(0n));
console.log("bigint.min(0n).parse(0n):", z.bigint().min(0n).parse(0n));
console.log("bigint.lte(100n).parse(100n):", z.bigint().lte(100n).parse(100n));
console.log("bigint.max(100n).parse(50n):", z.bigint().max(100n).parse(50n));

// Sign constraints
console.log("bigint.positive().parse(1n):", z.bigint().positive().parse(1n));
console.log("bigint.nonnegative().parse(0n):", z.bigint().nonnegative().parse(0n));
console.log("bigint.negative().parse(-1n):", z.bigint().negative().parse(-1n));
console.log("bigint.nonpositive().parse(0n):", z.bigint().nonpositive().parse(0n));

// .multipleOf() / .step()
console.log("bigint.multipleOf(3n).parse(9n):", z.bigint().multipleOf(3n).parse(9n));
console.log("bigint.multipleOf(5n).parse(15n):", z.bigint().multipleOf(5n).parse(15n));
console.log("bigint.multipleOf(3n) rejects 7n:", !z.bigint().multipleOf(3n).safeParse(7n).success);

// --- 7. Booleans ---
// z.boolean() validates that the input is true or false.
// Expected output: true and false pass; other types are rejected

console.log("\n--- Booleans ---");

console.log("z.boolean().parse(true):", z.boolean().parse(true));
console.log("z.boolean().parse(false):", z.boolean().parse(false));

const boolFail = z.boolean().safeParse("true");
console.log("z.boolean() rejects string 'true':", !boolFail.success);
if (!boolFail.success) console.log("Error:", boolFail.error.issues[0].message);

// --- 8. Dates ---
// z.date() validates that the input is a Date instance (not a string).
// It rejects invalid dates (where getTime() returns NaN).
// Expected output: valid Date objects pass; strings and invalid dates are rejected

console.log("\n--- Dates ---");

const now = new Date();
console.log("z.date().parse(new Date()):", z.date().parse(now));

// Strings are NOT accepted (use z.coerce.date() or z.iso.date() for that)
const strDate = z.date().safeParse("2024-01-01");
console.log("z.date() rejects date string:", !strDate.success);
if (!strDate.success) console.log("Error:", strDate.error.issues[0].message);

// Invalid Date is rejected
const invalidDate = z.date().safeParse(new Date("not-a-date"));
console.log("z.date() rejects invalid Date:", !invalidDate.success);
if (!invalidDate.success) console.log("Error:", invalidDate.error.issues[0].message);

// --- 9. Date Constraints — min and max ---
// Use .min() and .max() with Date objects to constrain the date range.
// Expected output: dates within range pass; dates outside range fail

console.log("\n--- Date Constraints ---");

const dateSchema = z.date()
  .min(new Date("2020-01-01"), { message: "Date must be after 2020-01-01" })
  .max(new Date("2030-12-31"), { message: "Date must be before 2030-12-31" });

console.log("Valid date:", dateSchema.parse(new Date("2025-06-15")));

// Date too early
const tooEarly = dateSchema.safeParse(new Date("2019-06-15"));
console.log("Too early rejected:", !tooEarly.success);
if (!tooEarly.success) console.log("Error:", tooEarly.error.issues[0].message);

// Date too late
const tooLate = dateSchema.safeParse(new Date("2031-06-15"));
console.log("Too late rejected:", !tooLate.success);
if (!tooLate.success) console.log("Error:", tooLate.error.issues[0].message);

// --- 10. Enums ---
// z.enum() creates a schema from a fixed set of string values.
// Expected output: valid enum values pass; invalid values are rejected

console.log("\n--- Enums ---");

const FishEnum = z.enum(["Salmon", "Tuna", "Trout"]);

console.log("FishEnum.parse('Salmon'):", FishEnum.parse("Salmon"));
console.log("FishEnum.parse('Tuna'):", FishEnum.parse("Tuna"));

// Invalid value rejected
const fishFail = FishEnum.safeParse("Cod");
console.log("FishEnum rejects 'Cod':", !fishFail.success);
if (!fishFail.success) console.log("Error:", fishFail.error.issues[0].message);

// --- 11. Enums from `as const` Arrays ---
// Define values in a const array and pass to z.enum() for type safety.
// Expected output: enum created from const array works identically

console.log("\n--- Enums from as const Arrays ---");

const FISH = ["Salmon", "Tuna", "Trout"] as const;
const FishFromArray = z.enum(FISH);

console.log("From const array:", FishFromArray.parse("Trout"));

// Type inference works
type Fish = z.infer<typeof FishFromArray>;
const myFish: Fish = "Salmon";
console.log("Typed variable:", myFish);

// --- 12. The .enum Property ---
// Every z.enum() schema exposes a .enum property — an object whose
// keys and values are the enum members. Useful for type-safe access.
// Expected output: .enum property provides access to all enum values

console.log("\n--- The .enum Property ---");

const FishSchema = z.enum(["Salmon", "Tuna", "Trout"]);

console.log("FishSchema.enum.Salmon:", FishSchema.enum.Salmon);
console.log("FishSchema.enum.Tuna:", FishSchema.enum.Tuna);
console.log("FishSchema.enum.Trout:", FishSchema.enum.Trout);
console.log("Full .enum object:", FishSchema.enum);

// --- 13. .exclude() and .extract() ---
// .extract() creates a new enum with only the specified values.
// .exclude() creates a new enum without the specified values.
// Expected output: subsets and exclusions produce correct enum schemas

console.log("\n--- .exclude() and .extract() ---");

const AllFish = z.enum(["Salmon", "Tuna", "Trout"]);

// .extract() — keep only specified values
const SalmonOrTrout = AllFish.extract(["Salmon", "Trout"]);
console.log("extract(['Salmon','Trout']).parse('Salmon'):", SalmonOrTrout.parse("Salmon"));
console.log("extract rejects 'Tuna':", !SalmonOrTrout.safeParse("Tuna").success);

// .exclude() — remove specified values
const NoTuna = AllFish.exclude(["Tuna"]);
console.log("exclude(['Tuna']).parse('Trout'):", NoTuna.parse("Trout"));
console.log("exclude rejects 'Tuna':", !NoTuna.safeParse("Tuna").success);

// --- 14. TypeScript Enums ---
// Use z.enum() with Object.values() to validate TypeScript enum values.
// Note: z.nativeEnum() is deprecated in Zod 4.
// Expected output: TypeScript enum values are validated through z.enum()

console.log("\n--- TypeScript Enums ---");

enum Direction {
  Up = "UP",
  Down = "DOWN",
  Left = "LEFT",
  Right = "RIGHT",
}

// Extract values from the TS enum for use with z.enum()
const DirectionSchema = z.enum(
  Object.values(Direction) as [string, ...string[]],
);

console.log("DirectionSchema.parse('UP'):", DirectionSchema.parse("UP"));
console.log("DirectionSchema.parse('LEFT'):", DirectionSchema.parse("LEFT"));

// Invalid direction rejected
const dirFail = DirectionSchema.safeParse("DIAGONAL");
console.log("Rejects 'DIAGONAL':", !dirFail.success);

// Note: z.nativeEnum() is deprecated in Zod 4.
// Use z.enum() with Object.values() as shown above.
