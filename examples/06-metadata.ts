// ============================================================
// File: examples/06-metadata.ts
// Source: https://zod.dev/metadata
// Description: Metadata and registries in Zod - creating custom
//   registries, the .register() method, z.globalRegistry, the
//   .meta() convenience method, .describe() shorthand, and
//   advanced registry patterns.
// ============================================================

import { z } from "zod";

console.log("=== Zod Metadata and Registries ===\n");

// --- 1. Creating a Custom Registry with z.registry() ---
// Registries are collections of schemas, each associated with
// strongly-typed metadata. You can add, retrieve, check, and
// remove schemas from a registry.
// Expected output: demonstrates add, has, get, and remove operations

const myRegistry = z.registry<{ description: string }>();

const mySchema = z.string();

// Add a schema with metadata
myRegistry.add(mySchema, { description: "A cool schema!" });

console.log("1a. Registry has schema:", myRegistry.has(mySchema));
// => true

console.log("1b. Registry get metadata:", myRegistry.get(mySchema));
// => { description: "A cool schema!" }

// Remove a schema from the registry
myRegistry.remove(mySchema);
console.log("1c. After remove, has schema:", myRegistry.has(mySchema));
// => false

// TypeScript enforces metadata types - only valid metadata is accepted
myRegistry.add(mySchema, { description: "Valid metadata" });
console.log("1d. Re-added with valid metadata:", myRegistry.get(mySchema));

// Clear the entire registry
myRegistry.clear();
console.log("1e. After clear, has schema:", myRegistry.has(mySchema));
// => false

// --- 2. The .register() Method for Inline Metadata Registration ---
// Schemas provide a .register() method for conveniently adding
// them to a registry. Unlike .meta() and .describe(), .register()
// returns the ORIGINAL schema instance (not a new one).
// Expected output: schema registered inline with metadata

const inlineRegistry = z.registry<{ description: string }>();

const nameSchema = z.string().register(inlineRegistry, {
  description: "The user's name",
});

const ageSchema = z.number().register(inlineRegistry, {
  description: "The user's age",
});

console.log("\n2a. Inline .register() - name metadata:", inlineRegistry.get(nameSchema));
console.log("2b. Inline .register() - age metadata:", inlineRegistry.get(ageSchema));

// You can use .register() inline within object schemas
const userSchema = z.object({
  name: z.string().register(inlineRegistry, { description: "User full name" }),
  email: z.string().register(inlineRegistry, { description: "User email address" }),
});

console.log("2c. Object with registered fields created successfully");

// A registry without a metadata type acts as a generic collection
const collectionRegistry = z.registry();
collectionRegistry.add(z.string());
collectionRegistry.add(z.number());
console.log("2d. Collection registry (no metadata) - has string:", collectionRegistry.has(z.string()));

// --- 3. z.globalRegistry and the .meta() Convenience Method ---
// Zod provides a built-in global registry (z.globalRegistry) that
// accepts metadata like id, title, description, and deprecated.
// The .meta() method is a convenient way to register a schema in
// z.globalRegistry. Unlike .register(), .meta() returns a NEW instance.
// Expected output: metadata attached via .meta() and retrieved

const emailSchema = z.string().meta({
  id: "email_address",
  title: "Email address",
  description: "Please enter a valid email address",
});

console.log("\n3a. .meta() retrieves metadata:", emailSchema.meta());
// => { id: "email_address", title: "Email address", description: "..." }

// Metadata is associated with a specific schema instance.
// Since Zod methods are immutable (return new instances), metadata
// doesn't carry over to derived schemas.
const baseString = z.string().meta({ description: "A cool string" });
console.log("3b. Base schema metadata:", baseString.meta());

// .meta() without arguments retrieves the metadata
console.log("3c. Retrieved via .meta():", baseString.meta()?.description);

// Register directly in z.globalRegistry
const idSchema = z.string();
idSchema.register(z.globalRegistry, {
  id: "user_id",
  title: "User ID",
  description: "Unique user identifier",
});

console.log("3d. globalRegistry lookup:", z.globalRegistry.get(idSchema));

// --- 4. The .describe() Shorthand Method ---
// The .describe() method is a shorthand for registering a schema
// in z.globalRegistry with just a description field. It's equivalent
// to calling .meta({ description: "..." }).
// Expected output: description attached via .describe()

const passwordSchema = z.string().describe("A secure password");

console.log("\n4a. .describe() metadata:", passwordSchema.meta());
// => { description: "A secure password" }

// .describe() is equivalent to .meta({ description: "..." })
const tokenSchema = z.string().meta({ description: "An auth token" });
console.log("4b. Equivalent .meta() metadata:", tokenSchema.meta());

// Both approaches register in z.globalRegistry
console.log("4c. passwordSchema in globalRegistry:", z.globalRegistry.has(passwordSchema));
console.log("4d. tokenSchema in globalRegistry:", z.globalRegistry.has(tokenSchema));

// --- 5. Advanced Registry Patterns ---
// Registries support advanced patterns like referencing inferred
// types with z.$output and constraining which schema types can
// be added to a registry.
// Expected output: type-safe examples metadata and constrained registries

// 5a. Referencing inferred types with z.$output
// The z.$output symbol references the schema's inferred output type,
// allowing metadata like "examples" to be type-safe.
type MyMeta = { examples: z.$output[] };
const typedRegistry = z.registry<MyMeta>();

typedRegistry.add(z.string(), { examples: ["hello", "world"] });
typedRegistry.add(z.number(), { examples: [1, 2, 3] });

console.log("\n5a. Typed registry - string examples:", typedRegistry.get(z.string()));
console.log("5b. Typed registry - number examples:", typedRegistry.get(z.number()));

// 5b. Constraining schema types
// Pass a second generic to z.registry() to restrict which schema
// types can be added. This registry only accepts string schemas.
const stringOnlyRegistry = z.registry<{ description: string }, z.ZodString>();

stringOnlyRegistry.add(z.string(), { description: "A string schema" });
// stringOnlyRegistry.add(z.number(), { ... }); // ❌ TypeScript error!

console.log("5c. Constrained registry (strings only):", stringOnlyRegistry.get(z.string()));

// --- 6. Special Handling for `id` ---
// Registries treat the `id` property specially. An Error will be thrown
// if multiple schemas are registered with the same `id` value.
// Expected output: error caught for duplicate id

console.log("\n6a. Special handling for 'id' — duplicate IDs throw:");
const idRegistry = z.registry<{ id: string; description: string }>();
const schemaX = z.string();
const schemaY = z.number();

idRegistry.add(schemaX, { id: "my-schema", description: "First" });
try {
  idRegistry.add(schemaY, { id: "my-schema", description: "Second" });
} catch (error) {
  console.log("    Duplicate id error:", (error as Error).message);
}

// --- 7. Metadata Immutability ---
// Metadata is associated with a specific schema instance. Since Zod
// methods are immutable (return new instances), metadata doesn't carry
// over to derived schemas.
// Expected output: metadata lost after .refine()

console.log("\n7a. Metadata immutability:");
const baseStr = z.string().meta({ description: "A base string" });
console.log("    Base metadata:", baseStr.meta());

const refinedStr = baseStr.refine((val) => val.length > 0);
console.log("    After .refine() metadata:", refinedStr.meta());
// => undefined

const refinedWithMeta = baseStr
  .refine((val) => val.length > 0)
  .meta({ description: "A non-empty string" });
console.log("    Re-attached metadata:", refinedWithMeta.meta());

// --- 8. Declaration Merging for GlobalMeta ---
// You can augment the GlobalMeta interface using TypeScript declaration
// merging to add custom fields. Add this to a zod.d.ts file:
//
// declare module "zod" {
//   interface GlobalMeta {
//     examples?: unknown[];
//   }
// }
// export {}

console.log("\n8. Declaration merging allows custom metadata fields");
console.log("   Add a zod.d.ts file to your project to extend GlobalMeta");

console.log("\n=== End of Metadata Examples ===");
