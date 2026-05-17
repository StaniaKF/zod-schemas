// ============================================================
// File: examples/03d-api-objects.ts
// Source: https://zod.dev/api
// Description: Zod API — Objects: defining object schemas,
//   strict/loose modes, catchall, shape access, keyof, extend,
//   safeExtend, pick, omit, partial, required, and recursive/
//   mutually-recursive types.
// ============================================================

import { z } from "zod";

console.log("=== Zod API — Objects ===\n");

// --- 1. z.object() ---
// Define an object schema with required fields. By default, z.object()
// strips unrecognized keys from the input. Use .optional() for optional fields.
// Expected output: valid objects parsed; unrecognized keys stripped

console.log("--- z.object() ---");

const User = z.object({
  name: z.string(),
  age: z.number(),
  email: z.string().optional(),
});

// Valid parse — all required fields present
const validUser = User.parse({ name: "Alice", age: 30, email: "alice@example.com" });
console.log("Valid user:", validUser);

// Optional field omitted
const noEmail = User.parse({ name: "Bob", age: 25 });
console.log("Without optional email:", noEmail);

// Unrecognized keys are stripped by default
const stripped = User.parse({ name: "Charlie", age: 40, role: "admin", active: true });
console.log("Stripped unrecognized keys:", stripped);

// Invalid input — missing required field
const invalid = User.safeParse({ name: "Dave" });
console.log("Missing 'age' field — success:", invalid.success);
if (!invalid.success) console.log("Error:", invalid.error.issues[0].message);

// --- 2. z.strictObject() ---
// Creates an object schema that throws an error if the input contains
// any unrecognized keys.
// Expected output: parsing fails when extra keys are present

console.log("\n--- z.strictObject() ---");

const StrictUser = z.strictObject({
  name: z.string(),
  age: z.number(),
});

// Valid — no extra keys
const strictValid = StrictUser.parse({ name: "Alice", age: 30 });
console.log("Strict valid:", strictValid);

// Invalid — extra key present
const strictInvalid = StrictUser.safeParse({ name: "Bob", age: 25, role: "admin" });
console.log("Strict with extra key — success:", strictInvalid.success);
if (!strictInvalid.success) console.log("Error:", strictInvalid.error.issues[0].message);

// --- 3. z.looseObject() ---
// Creates an object schema that allows unrecognized keys to pass through
// unchanged (they are preserved in the output).
// Expected output: extra keys remain in the parsed result

console.log("\n--- z.looseObject() ---");

const LooseUser = z.looseObject({
  name: z.string(),
  age: z.number(),
});

const looseResult = LooseUser.parse({ name: "Alice", age: 30, role: "admin", active: true });
console.log("Loose object (extra keys preserved):", looseResult);

// --- 4. .catchall() ---
// Validates any unrecognized keys against a given schema. Known keys use
// their own schemas; unknown keys must match the catchall schema.
// Expected output: unknown keys validated against the catchall schema

console.log("\n--- .catchall() ---");

const CatchallUser = z.object({
  name: z.string(),
  age: z.number(),
}).catchall(z.string());

// Extra keys must be strings
const catchallValid = CatchallUser.parse({ name: "Alice", age: 30, role: "admin" });
console.log("Catchall valid (extra string keys):", catchallValid);

// Extra key with non-string value fails
const catchallInvalid = CatchallUser.safeParse({ name: "Bob", age: 25, active: true });
console.log("Catchall with non-string extra key — success:", catchallInvalid.success);
if (!catchallInvalid.success) console.log("Error:", catchallInvalid.error.issues[0].message);

// --- 5. .shape ---
// Access the internal schemas of an object schema via .shape. Useful for
// reusing individual field schemas elsewhere.
// Expected output: individual field schemas accessed and used for parsing

console.log("\n--- .shape ---");

const Dog = z.object({
  name: z.string(),
  age: z.number(),
  breed: z.string(),
});

// Access individual field schemas
const nameSchema = Dog.shape.name;
const ageSchema = Dog.shape.age;

console.log("Dog.shape.name parse:", nameSchema.parse("Rex"));
console.log("Dog.shape.age parse:", ageSchema.parse(5));

// Fails with wrong type
const ageInvalid = ageSchema.safeParse("not a number");
console.log("Dog.shape.age with string — success:", ageInvalid.success);

// --- 6. .keyof() ---
// Creates a ZodEnum from the keys of an object schema. Useful for creating
// enums that stay in sync with your object shape.
// Expected output: a ZodEnum that accepts only the object's key names

console.log("\n--- .keyof() ---");

const Animal = z.object({
  name: z.string(),
  species: z.string(),
  age: z.number(),
});

const AnimalKey = Animal.keyof();

console.log("Valid key 'name':", AnimalKey.parse("name"));
console.log("Valid key 'species':", AnimalKey.parse("species"));
console.log("Valid key 'age':", AnimalKey.parse("age"));

// Invalid key
const keyInvalid = AnimalKey.safeParse("color");
console.log("Invalid key 'color' — success:", keyInvalid.success);

// --- 7. .extend() ---
// Add new fields to an object schema. You can also overwrite existing fields.
// An alternative spread syntax is available using {...A.shape, newField: schema}.
// Expected output: extended schemas include both original and new fields

console.log("\n--- .extend() ---");

const BaseUser = z.object({
  name: z.string(),
  age: z.number(),
});

// Add a new field
const ExtendedUser = BaseUser.extend({
  email: z.string(),
});

const extResult = ExtendedUser.parse({ name: "Alice", age: 30, email: "alice@example.com" });
console.log("Extended user:", extResult);

// Overwrite an existing field (age becomes string)
const OverwrittenUser = BaseUser.extend({
  age: z.string(),
});

const overwriteResult = OverwrittenUser.parse({ name: "Bob", age: "twenty-five" });
console.log("Overwritten age field:", overwriteResult);

// Alternative spread syntax
const SpreadUser = z.object({
  ...BaseUser.shape,
  role: z.string(),
});

const spreadResult = SpreadUser.parse({ name: "Charlie", age: 40, role: "admin" });
console.log("Spread syntax extend:", spreadResult);

// --- 8. .safeExtend() ---
// Like .extend() but prevents non-assignable overwrites — you cannot change
// a field's type to something incompatible. Also works with refined schemas.
// Expected output: safe extension succeeds for compatible additions

console.log("\n--- .safeExtend() ---");

const Person = z.object({
  name: z.string(),
  age: z.number(),
});

// Safe extend — adding a new field works fine
const PersonWithEmail = Person.safeExtend({
  email: z.string(),
});

const safeResult = PersonWithEmail.parse({ name: "Alice", age: 30, email: "alice@example.com" });
console.log("Safe extend with new field:", safeResult);

// Safe extend with a compatible narrowing (number -> z.number().int())
const PersonWithIntAge = Person.safeExtend({
  age: z.number().int(),
});

const intAgeResult = PersonWithIntAge.parse({ name: "Bob", age: 25 });
console.log("Safe extend with compatible narrowing:", intAgeResult);

// --- 9. .pick() ---
// Select specific keys from an object schema to create a new schema with
// only those fields. Similar to TypeScript's Pick utility type.
// Expected output: the picked schema only includes the selected fields

console.log("\n--- .pick() ---");

const Recipe = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  servings: z.number(),
});

// Pick only the title
const RecipeTitle = Recipe.pick({ title: true });

const pickResult = RecipeTitle.parse({ title: "Chocolate Cake" });
console.log("Picked title only:", pickResult);

// Pick multiple fields
const RecipeSummary = Recipe.pick({ title: true, servings: true });

const summaryResult = RecipeSummary.parse({ title: "Pasta", servings: 4 });
console.log("Picked title + servings:", summaryResult);

// Extra fields are stripped
const pickStripped = RecipeTitle.parse({ title: "Soup", id: "123", servings: 2 });
console.log("Pick strips other fields:", pickStripped);

// --- 10. .omit() ---
// Exclude specific keys from an object schema. Similar to TypeScript's
// Omit utility type.
// Expected output: the omitted schema excludes the specified fields

console.log("\n--- .omit() ---");

const Recipe2 = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  servings: z.number(),
});

// Omit the id field (useful for creation payloads)
const CreateRecipe = Recipe2.omit({ id: true });

const omitResult = CreateRecipe.parse({ title: "Salad", description: "Fresh greens", servings: 2 });
console.log("Omitted id:", omitResult);

// Omit multiple fields
const MinimalRecipe = Recipe2.omit({ id: true, description: true });

const minimalResult = MinimalRecipe.parse({ title: "Toast", servings: 1 });
console.log("Omitted id + description:", minimalResult);

// --- 11. .partial() ---
// Make all fields optional (like TypeScript's Partial<T>). You can also
// make only specific fields optional by passing a mask object.
// Expected output: partial schemas accept objects with missing fields

console.log("\n--- .partial() ---");

const Profile = z.object({
  name: z.string(),
  bio: z.string(),
  age: z.number(),
});

// All fields optional
const PartialProfile = Profile.partial();

const partialResult = PartialProfile.parse({ name: "Alice" });
console.log("Partial (only name):", partialResult);

const emptyResult = PartialProfile.parse({});
console.log("Partial (empty object):", emptyResult);

// Only specific fields optional
const PartialBio = Profile.partial({ bio: true });

const specificResult = PartialBio.parse({ name: "Bob", age: 30 });
console.log("Partial bio only:", specificResult);

// name and age are still required
const missingRequired = PartialBio.safeParse({ bio: "Hello" });
console.log("Missing required fields — success:", missingRequired.success);

// --- 12. .required() ---
// Make all fields required (the opposite of .partial()). Like TypeScript's
// Required<T>. You can also target specific fields.
// Expected output: required schemas reject objects with missing fields

console.log("\n--- .required() ---");

const OptionalProfile = z.object({
  name: z.string(),
  bio: z.string().optional(),
  avatar: z.string().optional(),
});

// Make all fields required
const RequiredProfile = OptionalProfile.required();

const reqResult = RequiredProfile.parse({ name: "Alice", bio: "Dev", avatar: "pic.png" });
console.log("All required:", reqResult);

// Missing previously-optional field now fails
const reqInvalid = RequiredProfile.safeParse({ name: "Bob" });
console.log("Missing bio and avatar — success:", reqInvalid.success);

// Make only specific fields required
const RequireBio = OptionalProfile.required({ bio: true });

const specificReq = RequireBio.parse({ name: "Charlie", bio: "Engineer" });
console.log("Only bio required (avatar still optional):", specificReq);

const missingBio = RequireBio.safeParse({ name: "Dave" });
console.log("Missing required bio — success:", missingBio.success);

// --- 13. Recursive Objects ---
// Zod supports self-referential (recursive) types using getter syntax inside
// z.object(). The key trick is using `get fieldName()` which defers evaluation,
// allowing the schema to reference itself.
// Expected output: recursive schemas parse nested tree-like structures

console.log("\n--- Recursive Objects ---");

// Self-referential type using getter syntax
const Category: z.ZodType<{
  name: string;
  subcategories: { name: string; subcategories: any[] }[];
}> = z.object({
  name: z.string(),
  get subcategories() {
    return z.array(Category);
  },
});

const tree = Category.parse({
  name: "Electronics",
  subcategories: [
    {
      name: "Phones",
      subcategories: [
        { name: "Smartphones", subcategories: [] },
        { name: "Feature Phones", subcategories: [] },
      ],
    },
    {
      name: "Laptops",
      subcategories: [],
    },
  ],
});

console.log("Recursive category tree:", JSON.stringify(tree, null, 2));

// --- 14. Mutually Recursive Types ---
// Two schemas can reference each other using the same getter pattern. Both
// schemas need explicit type annotations to resolve the circularity.
// Expected output: mutually recursive schemas parse interleaved nested structures

console.log("\n--- Mutually Recursive Types ---");

// Mutually recursive types: User has Posts, Post has an Author (User)
interface IUser {
  name: string;
  posts: IPost[];
}

interface IPost {
  title: string;
  author: IUser;
}

const UserSchema: z.ZodType<IUser> = z.object({
  name: z.string(),
  get posts() {
    return z.array(PostSchema);
  },
});

const PostSchema: z.ZodType<IPost> = z.object({
  title: z.string(),
  get author() {
    return UserSchema;
  },
});

const mutualData = UserSchema.parse({
  name: "Alice",
  posts: [
    {
      title: "Hello World",
      author: { name: "Alice", posts: [] },
    },
  ],
});

console.log("Mutually recursive — user:", mutualData.name);
console.log("Mutually recursive — first post:", mutualData.posts[0].title);
console.log("Mutually recursive — post author:", mutualData.posts[0].author.name);

// --- 15. Circularity Resolution with Type Annotations ---
// Without explicit type annotations, TypeScript may report circularity errors
// for recursive schemas. The fix is to annotate the schema variable with
// z.ZodType<YourInterface>.
// Expected output: the annotated recursive schema works correctly

console.log("\n--- Circularity Resolution ---");

// Solution: provide an explicit type annotation
interface IFileNode {
  name: string;
  children: IFileNode[];
}

const FileNode: z.ZodType<IFileNode> = z.object({
  name: z.string(),
  get children() {
    return z.array(FileNode);
  },
});

const fileTree = FileNode.parse({
  name: "src",
  children: [
    { name: "index.ts", children: [] },
    {
      name: "utils",
      children: [
        { name: "helpers.ts", children: [] },
      ],
    },
  ],
});

console.log("File tree root:", fileTree.name);
console.log("File tree children:", fileTree.children.map((c) => c.name));
console.log("Nested children:", fileTree.children[1].children.map((c) => c.name));
