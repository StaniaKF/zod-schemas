// ============================================================
// File: examples/01-introduction.ts
// Source: https://zod.dev/
// Description: Introduction to Zod — a schema declaration and
//   validation library for TypeScript. Demonstrates core purpose:
//   defining schemas, parsing data, and inferring TypeScript types.
// ============================================================

import { z } from "zod";

// --- What is Zod? ---
// Zod is a TypeScript-first schema declaration and validation library.
// You define a schema, and Zod can:
//   1. Validate (parse) unknown data against that schema at runtime
//   2. Infer a static TypeScript type from the schema — no duplication needed

console.log("=== Zod Introduction ===\n");

// --- Defining a Simple Schema ---
// The most basic building block is a primitive schema like z.string().
// It describes a value that must be a string.
// Expected output: "String schema parse result: hello"

const stringSchema = z.string();
const stringResult = stringSchema.parse("hello");
console.log("String schema parse result:", stringResult);

// --- Parsing Data with a Schema ---
// .parse() validates the input and returns the typed value if valid.
// If the input is invalid, it throws a ZodError.
// Expected output: "Number schema parse result: 42"

const numberSchema = z.number();
const numberResult = numberSchema.parse(42);
console.log("Number schema parse result:", numberResult);

// --- Inferring TypeScript Types with z.infer ---
// z.infer extracts the TypeScript type from any Zod schema.
// This means you define your schema once and get the type for free —
// no need to write a separate interface or type alias.
// Expected output: "User parsed successfully: { name: 'Alice', age: 30 }"

const userSchema = z.object({
  name: z.string(),
  age: z.number(),
});

// Infer the TypeScript type from the schema
type User = z.infer<typeof userSchema>;

// Now `user` is typed as { name: string; age: number }
const user: User = userSchema.parse({ name: "Alice", age: 30 });
console.log("User parsed successfully:", user);

// --- A More Complex Example with z.object ---
// z.object lets you define structured schemas with multiple fields.
// Combined with z.infer, you get full type safety without repetition.
// Expected output: "Product type-inferred fields — name: Widget, price: 9.99, inStock: true"

const productSchema = z.object({
  name: z.string(),
  price: z.number(),
  inStock: z.boolean(),
});

type Product = z.infer<typeof productSchema>;

const product: Product = productSchema.parse({
  name: "Widget",
  price: 9.99,
  inStock: true,
});
console.log(
  "Product type-inferred fields — name:",
  product.name + ",",
  "price:",
  product.price + ",",
  "inStock:",
  product.inStock,
);
