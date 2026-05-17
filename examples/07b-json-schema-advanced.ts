// ============================================================
// File: examples/07b-json-schema-advanced.ts
// Source: https://zod.dev/json-schema
// Description: Advanced JSON Schema options — io, cycles, reused,
//   override, uri parameters, and conversion details for strings,
//   numbers, objects, files, and nullability.
// ============================================================

import { z } from "zod";

console.log("=== Zod JSON Schema — Advanced Options & Conversion Details ===\n");

// --- 1. The `io` Parameter ---
// By default, z.toJSONSchema() generates the schema for the output type.
// When a schema uses transforms or pipes, input and output types differ.
// Use { io: "input" } to generate the JSON Schema for the input type.
// Expected output: different schemas for input vs output of a transform

// A schema that accepts a string but outputs a number via transform
const stringToNumber = z.string().transform((s) => parseInt(s, 10));

// Input schema — represents what the schema accepts before transformation
const inputSchema = z.toJSONSchema(stringToNumber, { io: "input" });
console.log("1a. Input JSON Schema:", JSON.stringify(inputSchema, null, 2));
// => { type: "string" } (the input type before transform)

// Output schema (default) — transforms can't be represented directly
// because the output type depends on runtime code
try {
  z.toJSONSchema(stringToNumber, { io: "output" });
} catch (e) {
  console.log("1b. Output of plain transform:", (e as Error).message);
}

// Use a pipe to make the output representable: transform + pipe to a schema
// The pipe's output schema IS representable in JSON Schema

// io with pipe schemas — input comes from first schema, output from last
const pipeSchema = z.string().transform(Number).pipe(z.number().int().min(1));

const pipeInput = z.toJSONSchema(pipeSchema, { io: "input" });
console.log("1c. Pipe input schema:", JSON.stringify(pipeInput, null, 2));
// => { type: "string" }

const pipeOutput = z.toJSONSchema(pipeSchema, { io: "output" });
console.log("1d. Pipe output schema:", JSON.stringify(pipeOutput, null, 2));
// => { type: "integer", minimum: 1 }

// --- 2. The `cycles` Parameter ---
// When a schema references itself (recursive), the cycles option controls
// how Zod handles the cycle:
//   - "ref" (default): uses $ref pointers for recursive references
//   - "throw": throws an error if a cycle is detected
// Expected output: JSON Schema with $ref for recursive structure

// A recursive schema: a category can have sub-categories
interface Category {
  name: string;
  children: Category[];
}

const categorySchema: z.ZodType<Category> = z.object({
  name: z.string(),
  children: z.lazy(() => categorySchema.array()),
});

// Default behavior ("ref") — uses $ref for the recursive reference
const categoryJsonSchema = z.toJSONSchema(categorySchema, { cycles: "ref" });
console.log("\n2a. Recursive schema with $ref:", JSON.stringify(categoryJsonSchema, null, 2));

// Using cycles: "throw" — throws an error on recursive schemas
try {
  z.toJSONSchema(categorySchema, { cycles: "throw" });
  console.log("2b. Should not reach here");
} catch (e) {
  console.log("2b. cycles: 'throw' error:", (e as Error).message);
}

// --- 3. The `reused` Parameter ---
// When the same schema instance is used in multiple places, the reused
// option controls whether it gets duplicated or extracted into $defs:
//   - "inline" (default): duplicates the schema at each usage site
//   - "ref": extracts reused schemas into $defs and references with $ref
// Expected output: inlined vs $defs-based JSON Schema

// A shared schema used in multiple places
const addressSchema = z.object({
  street: z.string(),
  city: z.string(),
  zip: z.string(),
});

const companySchema = z.object({
  name: z.string(),
  headquarters: addressSchema,
  shippingAddress: addressSchema,
});

// Default ("inline") — address schema is duplicated at each site
const inlined = z.toJSONSchema(companySchema, { reused: "inline" });
console.log("\n3a. Reused 'inline':", JSON.stringify(inlined, null, 2));

// Using "ref" — address schema is extracted into $defs
const withRefs = z.toJSONSchema(companySchema, { reused: "ref" });
console.log("3b. Reused 'ref':", JSON.stringify(withRefs, null, 2));

// --- 4. The `override` Callback ---
// The override option lets you customize the generated JSON Schema after
// processing. The callback receives { zodSchema, jsonSchema, path } and
// can mutate jsonSchema in place. It runs AFTER the default conversion.
//
// For types that throw (like z.date()), use the per-schema _zod.toJSONSchema
// method to intercept BEFORE processing, or combine with unrepresentable: "any".
// Expected output: customized JSON Schema with added annotations

// Example: adding a title annotation via override
const annotatedObj = z.object({ name: z.string(), age: z.number() });
const annotatedJson = z.toJSONSchema(annotatedObj, {
  override: ({ jsonSchema }) => {
    if ("properties" in jsonSchema) {
      (jsonSchema as Record<string, unknown>).title = "Person";
      (jsonSchema as Record<string, unknown>).description = "A person record";
    }
  },
});
console.log("\n4a. Override adding annotations:", JSON.stringify(annotatedJson, null, 2));

// For z.date() — use per-schema toJSONSchema to represent as ISO datetime
// This intercepts before the default processor (which would throw)
const startDate = z.date();
(startDate as any)._zod.toJSONSchema = () => ({ type: "string", format: "date-time" });

const endDate = z.date();
(endDate as any)._zod.toJSONSchema = () => ({ type: "string", format: "date-time" });

const eventSchema = z.object({
  title: z.string(),
  startDate,
  endDate,
});

const eventJsonSchema = z.toJSONSchema(eventSchema);
console.log("4b. Event schema with date as ISO datetime:", JSON.stringify(eventJsonSchema, null, 2));

// --- 5. The `uri` Option ---
// When generating JSON Schema from a registry, the uri option lets you
// customize the $ref URIs. The callback receives the schema id and
// returns the full URI to use in $ref pointers.
// Expected output: $ref URIs with custom base URL

const itemSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number(),
}).meta({ id: "Item" });

const orderSchema = z.object({
  orderId: z.string(),
  items: z.array(itemSchema),
}).meta({ id: "Order" });

// Create a registry and register schemas
const registry = z.registry<{ id: string }>();
registry.add(itemSchema, { id: "Item" });
registry.add(orderSchema, { id: "Order" });

// Generate with custom URI mapping
const registrySchema = z.toJSONSchema(registry, {
  uri: (id) => `https://example.com/schemas/${id}.json`,
});
console.log("\n5. Registry with custom URIs:", JSON.stringify(registrySchema, null, 2));

// --- 6. Conversion Details — String Formats ---
// Zod converts string validation methods to JSON Schema format/pattern:
//   .email() => { format: "email" }
//   .datetime() => { format: "date-time" }
//   .uuid() => { format: "uuid" }
//   .url() => { format: "uri" }
//   .base64() => { contentEncoding: "base64" }
//   .regex() => { pattern: "..." }
// Expected output: JSON Schema with appropriate format fields

const formats = {
  email: z.toJSONSchema(z.string().email()),
  datetime: z.toJSONSchema(z.string().datetime()),
  date: z.toJSONSchema(z.string().date()),
  ipv4: z.toJSONSchema(z.string().ipv4()),
  ipv6: z.toJSONSchema(z.string().ipv6()),
  uuid: z.toJSONSchema(z.string().uuid()),
  url: z.toJSONSchema(z.string().url()),
};

console.log("\n6a. String format conversions:");
for (const [name, schema] of Object.entries(formats)) {
  console.log(`  z.string().${name}() =>`, JSON.stringify(schema));
}

// base64 uses contentEncoding instead of format
const base64Schema = z.toJSONSchema(z.string().base64());
console.log("6b. z.string().base64() =>", JSON.stringify(base64Schema, null, 2));

// regex uses pattern
const regexSchema = z.toJSONSchema(z.string().regex(/^[A-Z]{3}-\d{4}$/));
console.log("6c. z.string().regex() =>", JSON.stringify(regexSchema, null, 2));

// --- 7. Conversion Details — Numeric Types ---
// Zod numeric schemas map to JSON Schema:
//   z.number() => { type: "number" }
//   z.int() => { type: "integer" }
//   z.float32() => { type: "number" } with float32 bounds
//   z.float64() => { type: "number" } with float64 bounds
// Constraints like .min(), .max(), .multipleOf() map directly.
// Expected output: JSON Schema with type and constraint fields

const numberSchema = z.toJSONSchema(z.number());
console.log("\n7a. z.number() =>", JSON.stringify(numberSchema));

const intSchema = z.toJSONSchema(z.int());
console.log("7b. z.int() =>", JSON.stringify(intSchema));

const float32Schema = z.toJSONSchema(z.float32());
console.log("7c. z.float32() =>", JSON.stringify(float32Schema));

const float64Schema = z.toJSONSchema(z.float64());
console.log("7d. z.float64() =>", JSON.stringify(float64Schema));

// Number with constraints
const constrainedNumber = z.toJSONSchema(
  z.number().min(0).max(100).multipleOf(5)
);
console.log("7e. Constrained number =>", JSON.stringify(constrainedNumber, null, 2));

// --- 8. Conversion Details — Object Schemas ---
// Zod object schemas differ in how they handle extra properties:
//   z.object() => additionalProperties: false (strips unknown keys)
//   z.looseObject() => omitted (allows additional properties)
//   z.strictObject() => additionalProperties: false (rejects unknown keys)
// In input mode, z.object() omits additionalProperties because it
// accepts any input (extra keys are stripped during parsing).
// Expected output: different additionalProperties behavior

// z.object() — strips unknown keys, output has additionalProperties: false
const objSchema = z.object({ name: z.string(), age: z.number() });
const objJson = z.toJSONSchema(objSchema);
console.log("\n8a. z.object() =>", JSON.stringify(objJson, null, 2));

// z.looseObject() — allows additional properties (passthrough)
const looseSchema = z.looseObject({ name: z.string(), age: z.number() });
const looseJson = z.toJSONSchema(looseSchema);
console.log("8b. z.looseObject() =>", JSON.stringify(looseJson, null, 2));

// z.strictObject() — rejects unknown keys
const strictSchema = z.strictObject({ name: z.string(), age: z.number() });
const strictJson = z.toJSONSchema(strictSchema);
console.log("8c. z.strictObject() =>", JSON.stringify(strictJson, null, 2));

// In input mode, z.object() omits additionalProperties
const objInputJson = z.toJSONSchema(objSchema, { io: "input" });
console.log("8d. z.object() with io:'input' =>", JSON.stringify(objInputJson, null, 2));

// --- 9. Conversion Details — File Schemas ---
// z.file() converts to a JSON Schema representation for binary uploads:
//   { type: "string", format: "binary", contentEncoding: "binary" }
// File size constraints map to minLength/maxLength, and MIME type
// constraints map to contentMediaType.
// Expected output: JSON Schema with binary format and constraints

const fileSchema = z.toJSONSchema(z.file());
console.log("\n9a. z.file() =>", JSON.stringify(fileSchema, null, 2));

// File with size and MIME type constraints
const imageFileSchema = z.toJSONSchema(
  z.file()
    .min(1024)             // minimum 1KB
    .max(5 * 1024 * 1024)  // maximum 5MB
    .mime("image/png")      // only PNG images
);
console.log("9b. File with constraints =>", JSON.stringify(imageFileSchema, null, 2));

// --- 10. Conversion Details — Nullability ---
// Zod handles null and optional values with specific JSON Schema patterns:
//   z.null() => { type: "null" }
//   z.nullable(schema) => anyOf: [schema, { type: "null" }]
//   z.optional(schema) => schema as-is (affects parent's "required" array)
// Expected output: different nullability representations

// z.null() — the null type
const nullSchema = z.toJSONSchema(z.null());
console.log("\n10a. z.null() =>", JSON.stringify(nullSchema));

// z.nullable() — value OR null
const nullableString = z.toJSONSchema(z.nullable(z.string()));
console.log("10b. z.nullable(z.string()) =>", JSON.stringify(nullableString, null, 2));

// z.optional() — the schema itself doesn't change
const optionalString = z.toJSONSchema(z.optional(z.string()));
console.log("10c. z.optional(z.string()) =>", JSON.stringify(optionalString));

// How optional affects the parent object's "required" array
const profileSchema = z.object({
  name: z.string(),                    // required
  bio: z.optional(z.string()),          // optional — not in "required"
  nickname: z.nullable(z.string()),     // required but can be null
});

const profileJson = z.toJSONSchema(profileSchema);
console.log("10d. Profile schema:", JSON.stringify(profileJson, null, 2));

console.log("\n=== End of Advanced JSON Schema Examples ===");
