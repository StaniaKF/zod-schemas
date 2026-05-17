// ============================================================
// File: examples/07-json-schema.ts
// Source: https://zod.dev/json-schema
// Description: JSON Schema conversion in Zod - converting Zod
//   schemas to JSON Schema with z.toJSONSchema(), converting
//   JSON Schema to Zod with z.fromJSONSchema(), targeting
//   different JSON Schema versions, metadata integration,
//   handling unrepresentable types, and registry-based generation.
// ============================================================

import { z } from "zod";

console.log("=== Zod JSON Schema Conversion ===\n");

// --- 1. z.toJSONSchema() — Convert a Zod Schema to JSON Schema ---
// The z.toJSONSchema() function converts a Zod schema into a
// standard JSON Schema object. JSON Schema is widely used in
// OpenAPI definitions and AI structured outputs.
// Expected output: a JSON Schema object with type, properties, required

const userSchema = z.object({
  name: z.string(),
  age: z.number(),
});

const jsonSchema = z.toJSONSchema(userSchema);
console.log("1a. Basic toJSONSchema:", JSON.stringify(jsonSchema, null, 2));
// => { type: "object", properties: { name: { type: "string" }, age: { type: "number" } }, required: [...] }

// String schemas with constraints are also converted
const emailSchema = z.string().min(5).max(100);
const emailJsonSchema = z.toJSONSchema(emailSchema);
console.log("1b. String with constraints:", JSON.stringify(emailJsonSchema, null, 2));
// => { type: "string", minLength: 5, maxLength: 100 }

// Array schemas
const tagsSchema = z.array(z.string()).min(1).max(10);
const tagsJsonSchema = z.toJSONSchema(tagsSchema);
console.log("1c. Array schema:", JSON.stringify(tagsJsonSchema, null, 2));

// --- 2. z.fromJSONSchema() — Convert JSON Schema to a Zod Schema ---
// The z.fromJSONSchema() function (experimental) converts a JSON
// Schema object into a Zod schema that can be used for validation.
// Expected output: successful parsing using the converted schema

const inputJsonSchema = {
  type: "object" as const,
  properties: {
    name: { type: "string" as const },
    age: { type: "number" as const },
  },
  required: ["name", "age"],
};

const zodFromJson = z.fromJSONSchema(inputJsonSchema);

const validData = { name: "Alice", age: 30 };
const parseResult = zodFromJson.safeParse(validData);
console.log("\n2a. fromJSONSchema parse valid data:", parseResult.success);
// => true

const invalidData = { name: 123, age: "not a number" };
const failResult = zodFromJson.safeParse(invalidData);
console.log("2b. fromJSONSchema parse invalid data:", failResult.success);
// => false
if (!failResult.success) {
  console.log("2c. Validation errors:", failResult.error.issues.length, "issue(s)");
}

// --- 3. Target Parameter — Different JSON Schema Versions ---
// The target parameter controls which JSON Schema version to output.
// Supported targets: "draft-2020-12" (default), "draft-07",
// "draft-04", and "openapi-3.0".
// Expected output: JSON Schema objects with version-specific syntax

const schema = z.object({
  name: z.string(),
  tags: z.array(z.string()),
});

// Default: Draft 2020-12
const draft2020 = z.toJSONSchema(schema, { target: "draft-2020-12" });
console.log("\n3a. Draft 2020-12 (default):", JSON.stringify(draft2020, null, 2));

// Draft 07
const draft07 = z.toJSONSchema(schema, { target: "draft-07" });
console.log("3b. Draft 07:", JSON.stringify(draft07, null, 2));

// OpenAPI 3.0
const openapi30 = z.toJSONSchema(schema, { target: "openapi-3.0" });
console.log("3c. OpenAPI 3.0:", JSON.stringify(openapi30, null, 2));

// --- 4. Metadata Integration with JSON Schema Conversion ---
// When schemas have metadata attached via .meta(), those fields
// are included in the generated JSON Schema. This is useful for
// adding title, description, and other annotations.
// Expected output: JSON Schema with title and description fields

const productSchema = z.object({
  id: z.string().meta({ title: "Product ID", description: "Unique product identifier" }),
  name: z.string().meta({ title: "Product Name", description: "Display name of the product" }),
  price: z.number().meta({ title: "Price", description: "Price in USD" }),
});

const productJsonSchema = z.toJSONSchema(productSchema);
console.log("\n4a. Schema with metadata:", JSON.stringify(productJsonSchema, null, 2));
// Properties will include title and description from .meta()

// Custom metadata fields are also passed through
const annotatedSchema = z.string().meta({
  title: "Username",
  description: "The user's login name",
  examples: ["alice", "bob"],
});

const annotatedJsonSchema = z.toJSONSchema(annotatedSchema);
console.log("4b. Custom metadata in JSON Schema:", JSON.stringify(annotatedJsonSchema, null, 2));

// --- 5. Handling Unrepresentable Types ---
// Some Zod types have no JSON Schema equivalent (e.g., z.bigint(),
// z.date(), z.symbol(), z.undefined()). By default, toJSONSchema
// throws an error for these. The "unrepresentable" option controls
// this behavior:
//   - "throw" (default): throws an error
//   - "any": converts to {} (equivalent of unknown in JSON Schema)
// Expected output: error caught for default, {} for "any" mode

// Default behavior: throws on unrepresentable types
try {
  z.toJSONSchema(z.date());
  console.log("\n5a. Should not reach here");
} catch (error) {
  console.log("\n5a. Unrepresentable type (default 'throw'):", (error as Error).message);
}

// Using "any" mode: unrepresentable types become {}
const dateAsAny = z.toJSONSchema(z.date(), { unrepresentable: "any" });
console.log("5b. Unrepresentable with 'any' option:", JSON.stringify(dateAsAny));
// => {}

// Object with a mix of representable and unrepresentable fields
const mixedSchema = z.object({
  name: z.string(),
  createdAt: z.date(),
});

const mixedJsonSchema = z.toJSONSchema(mixedSchema, { unrepresentable: "any" });
console.log("5c. Mixed schema with 'any':", JSON.stringify(mixedJsonSchema, null, 2));
// The date field becomes {} while string remains { type: "string" }

// --- 6. Registry-Based JSON Schema Generation ---
// When schemas are registered with an "id" in a registry, passing
// that registry as the metadata option to z.toJSONSchema() will
// extract those schemas as $defs and reference them with $ref.
// This creates interlinked JSON Schemas.
// Expected output: JSON Schema with $defs and $ref references

const registry = z.registry<{ id: string; description?: string }>();

const addressSchema = z.object({
  street: z.string(),
  city: z.string(),
  zip: z.string(),
}).register(registry, { id: "Address", description: "A mailing address" });

const personSchema = z.object({
  name: z.string(),
  address: addressSchema,
}).register(registry, { id: "Person", description: "A person with an address" });

// Generate JSON Schema with registry — schemas with "id" become $defs
const personJsonSchema = z.toJSONSchema(personSchema, { metadata: registry });
console.log("\n6a. Registry-based JSON Schema:", JSON.stringify(personJsonSchema, null, 2));
// The Address schema will be extracted as a $def and referenced via $ref

// Multiple schemas referencing the same registered schema
const companySchema = z.object({
  name: z.string(),
  headquarters: addressSchema,
  ceo: personSchema,
});

const companyJsonSchema = z.toJSONSchema(companySchema, { metadata: registry });
console.log("6b. Interlinked schemas:", JSON.stringify(companyJsonSchema, null, 2));
// Both Address and Person are extracted as $defs

console.log("\n=== End of JSON Schema Examples ===");
