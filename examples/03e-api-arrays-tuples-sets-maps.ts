// ============================================================
// File: examples/03e-api-arrays-tuples-sets-maps.ts
// Source: https://zod.dev/api
// Description: Zod API — Arrays, Tuples, Sets, Maps & Files:
//   defining collection schemas, applying constraints, and
//   working with binary file validation.
// ============================================================

import { z } from "zod";

console.log("=== Zod API — Arrays, Tuples, Sets, Maps & Files ===\n");

// --- 1. Arrays ---
// z.array() defines an array schema with a specific element type.
// Expected output: parsing succeeds for valid arrays; fails for invalid elements.

console.log("--- Arrays ---");

const StringArray = z.array(z.string());

console.log("Valid string array:", StringArray.parse(["hello", "world"]));
console.log("Empty array is valid:", StringArray.parse([]));

// Invalid — contains non-string elements
const invalidArray = StringArray.safeParse(["hello", 42, true]);
console.log("Mixed types — success:", invalidArray.success);
if (!invalidArray.success) console.log("Error:", invalidArray.error.issues[0].message);

// --- 2. .array() shorthand ---
// Any Zod schema has an .array() method that wraps it in z.array().
// z.string().array() is equivalent to z.array(z.string()).
// Expected output: both forms produce equivalent schemas.

console.log("\n--- .array() shorthand ---");

const NumberArray = z.number().array();

console.log("Shorthand number array:", NumberArray.parse([1, 2, 3]));

const shorthandInvalid = NumberArray.safeParse([1, "two", 3]);
console.log("Shorthand with invalid element — success:", shorthandInvalid.success);

// --- 3. .unwrap() ---
// Use .unwrap() on an array schema to retrieve the element schema.
// Expected output: the unwrapped schema validates individual elements.

console.log("\n--- .unwrap() ---");

const Tags = z.array(z.string());
const TagElement = Tags.unwrap();

console.log("Unwrapped element parse:", TagElement.parse("typescript"));

const unwrapInvalid = TagElement.safeParse(123);
console.log("Unwrapped with number — success:", unwrapInvalid.success);

// --- 4. Array constraints: .min(), .max(), .length(), .nonempty() ---
// .min(n) — minimum number of elements
// .max(n) — maximum number of elements
// .length(n) — exact number of elements
// .nonempty() — at least one element (equivalent to .min(1))
// Expected output: constraints reject arrays that don't meet length requirements.

console.log("\n--- Array constraints ---");

// .min() — at least 2 elements
const AtLeastTwo = z.array(z.number()).min(2);
console.log("Min 2 — valid:", AtLeastTwo.parse([1, 2, 3]));

const minFail = AtLeastTwo.safeParse([1]);
console.log("Min 2 — too few — success:", minFail.success);
if (!minFail.success) console.log("Error:", minFail.error.issues[0].message);

// .max() — at most 3 elements
const AtMostThree = z.array(z.string()).max(3);
console.log("Max 3 — valid:", AtMostThree.parse(["a", "b"]));

const maxFail = AtMostThree.safeParse(["a", "b", "c", "d"]);
console.log("Max 3 — too many — success:", maxFail.success);

// .length() — exactly 2 elements
const ExactlyTwo = z.array(z.boolean()).length(2);
console.log("Length 2 — valid:", ExactlyTwo.parse([true, false]));

const lengthFail = ExactlyTwo.safeParse([true]);
console.log("Length 2 — wrong count — success:", lengthFail.success);

// .nonempty() — at least one element
const NonEmpty = z.array(z.string()).nonempty();
console.log("Nonempty — valid:", NonEmpty.parse(["hello"]));

const emptyFail = NonEmpty.safeParse([]);
console.log("Nonempty — empty array — success:", emptyFail.success);
if (!emptyFail.success) console.log("Error:", emptyFail.error.issues[0].message);

// --- 5. Tuples ---
// z.tuple() defines a fixed-length array where each element has its own type.
// Expected output: parsing succeeds when each position matches its expected type.

console.log("\n--- Tuples ---");

const Triple = z.tuple([z.string(), z.number(), z.boolean()]);

console.log("Valid tuple:", Triple.parse(["hello", 42, true]));

// Wrong type at position 1
const wrongType = Triple.safeParse(["hello", "not a number", true]);
console.log("Wrong type at index 1 — success:", wrongType.success);
if (!wrongType.success) console.log("Error:", wrongType.error.issues[0].message);

// Wrong length
const wrongLength = Triple.safeParse(["hello", 42]);
console.log("Too few elements — success:", wrongLength.success);

// --- 6. Variadic tuples (rest argument) ---
// Pass a second argument to z.tuple() to define a rest element type.
// Creates [string, ...number[]] — fixed leading elements + variadic rest.
// Expected output: accepts fixed leading elements plus trailing rest elements.

console.log("\n--- Variadic tuples (rest argument) ---");

const VariadicTuple = z.tuple([z.string()], z.number());

console.log("Variadic — one string, no rest:", VariadicTuple.parse(["label"]));
console.log("Variadic — one string + numbers:", VariadicTuple.parse(["scores", 10, 20, 30]));

// Invalid — rest element is not a number
const variadicInvalid = VariadicTuple.safeParse(["label", 1, "oops", 3]);
console.log("Variadic with invalid rest — success:", variadicInvalid.success);
if (!variadicInvalid.success) console.log("Error:", variadicInvalid.error.issues[0].message);

// Invalid — wrong first element type
const missingFirst = VariadicTuple.safeParse([100, 200]);
console.log("Variadic with wrong first type — success:", missingFirst.success);

// --- 7. Maps ---
// z.map() validates Map instances with typed keys and values.
// Expected output: parsing succeeds for valid Map instances with correct key/value types.

console.log("\n--- Maps ---");

const StringNumberMap = z.map(z.string(), z.number());

const validMap = new Map([
  ["apples", 5],
  ["bananas", 3],
  ["oranges", 8],
]);

console.log("Valid map:", StringNumberMap.parse(validMap));
console.log("Empty map:", StringNumberMap.parse(new Map()));

// Invalid — value is not a number
const invalidMap = new Map<string, unknown>([
  ["apples", 5],
  ["bananas", "three"],
]);

const mapInvalid = StringNumberMap.safeParse(invalidMap);
console.log("Map with invalid value — success:", mapInvalid.success);
if (!mapInvalid.success) console.log("Error:", mapInvalid.error.issues[0].message);

// Invalid — key is not a string
const badKeyMap = new Map<unknown, number>([
  [42, 100],
]);

const keyInvalid = StringNumberMap.safeParse(badKeyMap);
console.log("Map with invalid key — success:", keyInvalid.success);

// --- 8. Sets ---
// z.set() validates Set instances with a specific element type.
// Expected output: parsing succeeds for valid Set instances.

console.log("\n--- Sets ---");

const NumberSet = z.set(z.number());

console.log("Valid set:", NumberSet.parse(new Set([1, 2, 3])));
console.log("Empty set:", NumberSet.parse(new Set()));

// Invalid — contains non-number element
const invalidSet = NumberSet.safeParse(new Set([1, "two", 3]));
console.log("Set with invalid element — success:", invalidSet.success);
if (!invalidSet.success) console.log("Error:", invalidSet.error.issues[0].message);

// --- 9. Set constraints: .min(), .max(), .size() ---
// .min(n) — minimum number of elements
// .max(n) — maximum number of elements
// .size(n) — exact number of elements
// Expected output: constraints reject sets that don't meet size requirements.

console.log("\n--- Set constraints ---");

// .min() — at least 2 elements
const AtLeastTwoSet = z.set(z.string()).min(2);
console.log("Min 2 set — valid:", AtLeastTwoSet.parse(new Set(["a", "b", "c"])));

const setMinFail = AtLeastTwoSet.safeParse(new Set(["only one"]));
console.log("Min 2 set — too few — success:", setMinFail.success);
if (!setMinFail.success) console.log("Error:", setMinFail.error.issues[0].message);

// .max() — at most 3 elements
const AtMostThreeSet = z.set(z.number()).max(3);
console.log("Max 3 set — valid:", AtMostThreeSet.parse(new Set([1, 2])));

const setMaxFail = AtMostThreeSet.safeParse(new Set([1, 2, 3, 4]));
console.log("Max 3 set — too many — success:", setMaxFail.success);

// .size() — exactly 2 elements
const ExactTwoSet = z.set(z.boolean()).size(2);
console.log("Size 2 set — valid:", ExactTwoSet.parse(new Set([true, false])));

const setSizeFail = ExactTwoSet.safeParse(new Set([true]));
console.log("Size 2 set — wrong count — success:", setSizeFail.success);
if (!setSizeFail.success) console.log("Error:", setSizeFail.error.issues[0].message);

// --- 10. Files ---
// z.file() validates File or Blob instances.
// Useful for form upload validation.
// Expected output: parsing succeeds for valid File/Blob instances.

console.log("\n--- Files ---");

const FileSchema = z.file();

const testFile = new File(["hello world"], "test.txt", { type: "text/plain" });
console.log("Valid file:", FileSchema.parse(testFile));

// Invalid — not a File
const fileInvalid = FileSchema.safeParse("not a file");
console.log("String input — success:", fileInvalid.success);
if (!fileInvalid.success) console.log("Error:", fileInvalid.error.issues[0].message);

// Blob is not accepted by z.file() — only File instances
const testBlob = new Blob(["some content"], { type: "text/plain" });
const blobInvalid = FileSchema.safeParse(testBlob);
console.log("Blob input — success:", blobInvalid.success);

// --- 11. File constraints: .min(), .max() ---
// .min(bytes) — minimum file size in bytes
// .max(bytes) — maximum file size in bytes
// Expected output: constraints reject files that are too small or too large.

console.log("\n--- File size constraints ---");

// .max() — maximum 1KB
const SmallFile = z.file().max(1024);

const smallFile = new File(["short"], "small.txt", { type: "text/plain" });
console.log("Small file (within limit):", SmallFile.parse(smallFile));

const largeContent = "x".repeat(2000);
const largeFile = new File([largeContent], "large.txt", { type: "text/plain" });
const maxFileFail = SmallFile.safeParse(largeFile);
console.log("Large file (over limit) — success:", maxFileFail.success);
if (!maxFileFail.success) console.log("Error:", maxFileFail.error.issues[0].message);

// .min() — minimum 5 bytes
const MinFile = z.file().min(5);

const tinyFile = new File(["hi"], "tiny.txt", { type: "text/plain" });
const minFileFail = MinFile.safeParse(tinyFile);
console.log("Tiny file (under min) — success:", minFileFail.success);
if (!minFileFail.success) console.log("Error:", minFileFail.error.issues[0].message);

// --- 12. File MIME type validation ---
// .mime(type) — restrict to a specific MIME type (string or array of strings)
// Expected output: files with non-matching MIME types are rejected.

console.log("\n--- File MIME type validation ---");

// Single MIME type
const PngOnly = z.file().mime("image/png");

const pngFile = new File(["fake png data"], "image.png", { type: "image/png" });
console.log("PNG file:", PngOnly.parse(pngFile));

const jpegFile = new File(["fake jpeg data"], "photo.jpg", { type: "image/jpeg" });
const mimeFail = PngOnly.safeParse(jpegFile);
console.log("JPEG file with PNG schema — success:", mimeFail.success);
if (!mimeFail.success) console.log("Error:", mimeFail.error.issues[0].message);

// Multiple MIME types
const ImageFile = z.file().mime(["image/png", "image/jpeg"]);

console.log("PNG with multi-mime:", ImageFile.parse(pngFile));
console.log("JPEG with multi-mime:", ImageFile.parse(jpegFile));

const pdfFile = new File(["fake pdf"], "doc.pdf", { type: "application/pdf" });
const multiMimeFail = ImageFile.safeParse(pdfFile);
console.log("PDF with image-only schema — success:", multiMimeFail.success);
if (!multiMimeFail.success) console.log("Error:", multiMimeFail.error.issues[0].message);

// --- 13. Combining file constraints ---
// Chain multiple constraints for comprehensive file validation.
// Expected output: all constraints are enforced simultaneously.

console.log("\n--- Combining file constraints ---");

// Upload schema: PNG or JPEG, between 1KB and 5MB
const UploadSchema = z.file()
  .mime(["image/png", "image/jpeg"])
  .min(1024)              // at least 1KB
  .max(5 * 1024 * 1024); // at most 5MB

// Valid — correct type and size
const validUpload = new File(["x".repeat(2048)], "photo.png", { type: "image/png" });
console.log("Valid upload:", UploadSchema.parse(validUpload));

// Too small
const tooSmall = new File(["tiny"], "small.png", { type: "image/png" });
const smallFail = UploadSchema.safeParse(tooSmall);
console.log("Too small — success:", smallFail.success);

// Wrong MIME type
const wrongMime = new File(["x".repeat(2048)], "doc.pdf", { type: "application/pdf" });
const typeFail = UploadSchema.safeParse(wrongMime);
console.log("Wrong MIME type — success:", typeFail.success);
