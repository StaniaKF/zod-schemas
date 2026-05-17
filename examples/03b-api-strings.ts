// ============================================================
// File: examples/03b-api-strings.ts
// Source: https://zod.dev/api
// Description: Zod API — Strings, String Formats & Template
//   Literals. Covers string validations, string transforms,
//   built-in string format schemas, email customization, UUID
//   versions, URL options, ISO datetime options, IP/CIDR/MAC,
//   JWT/Hash, custom formats, and template literals.
// ============================================================

import { z } from "zod";

console.log("=== Zod API — Strings, String Formats & Template Literals ===\n");

// --- 1. String Validations ---
// Zod strings support built-in validation methods: .max(), .min(),
// .length(), .regex(), .startsWith(), .endsWith(), .includes(),
// .uppercase(), .lowercase().
// Expected output: each validation demonstrated with passing and failing cases

console.log("--- String Validations ---");

// .max() — maximum length
const maxFive = z.string().max(5);
console.log("max(5) 'hello':", maxFive.safeParse("hello").success);
console.log("max(5) 'hello!!':", maxFive.safeParse("hello!!").success);

// .min() — minimum length
const minThree = z.string().min(3);
console.log("min(3) 'abc':", minThree.safeParse("abc").success);
console.log("min(3) 'ab':", minThree.safeParse("ab").success);

// .length() — exact length
const exactFour = z.string().length(4);
console.log("length(4) 'abcd':", exactFour.safeParse("abcd").success);
console.log("length(4) 'abc':", exactFour.safeParse("abc").success);

// .regex() — custom pattern
const hexColor = z.string().regex(/^#[0-9a-f]{6}$/i);
console.log("regex hex '#ff00aa':", hexColor.safeParse("#ff00aa").success);
console.log("regex hex 'nope':", hexColor.safeParse("nope").success);

// .startsWith()
const startsHello = z.string().startsWith("hello");
console.log("startsWith 'hello world':", startsHello.safeParse("hello world").success);
console.log("startsWith 'world hello':", startsHello.safeParse("world hello").success);

// .endsWith()
const endsWorld = z.string().endsWith("world");
console.log("endsWith 'hello world':", endsWorld.safeParse("hello world").success);
console.log("endsWith 'world hello':", endsWorld.safeParse("world hello").success);

// .includes()
const includesFoo = z.string().includes("foo");
console.log("includes 'foobar':", includesFoo.safeParse("foobar").success);
console.log("includes 'barbaz':", includesFoo.safeParse("barbaz").success);

// .uppercase() — must be all uppercase
const upper = z.string().uppercase();
console.log("uppercase 'HELLO':", upper.safeParse("HELLO").success);
console.log("uppercase 'Hello':", upper.safeParse("Hello").success);

// .lowercase() — must be all lowercase
const lower = z.string().lowercase();
console.log("lowercase 'hello':", lower.safeParse("hello").success);
console.log("lowercase 'Hello':", lower.safeParse("Hello").success);

// --- 2. String Transforms ---
// These methods transform the input string during parsing:
// .trim(), .toLowerCase(), .toUpperCase(), .normalize().
// Expected output: each transform modifies the input and returns the transformed value

console.log("\n--- String Transforms ---");

// .trim() — removes leading/trailing whitespace
const trimmed = z.string().trim();
console.log("trim '  hello  ':", JSON.stringify(trimmed.parse("  hello  ")));

// .toLowerCase()
const toLower = z.string().toLowerCase();
console.log("toLowerCase 'HELLO':", toLower.parse("HELLO"));

// .toUpperCase()
const toUpper = z.string().toUpperCase();
console.log("toUpperCase 'hello':", toUpper.parse("hello"));

// .normalize() — Unicode normalization
const normalized = z.string().normalize();
const cafeNFD = "cafe\u0301"; // 'café' in NFD form
const normalizeResult = normalized.parse(cafeNFD);
console.log("normalize NFD 'café':", normalizeResult, "length:", normalizeResult.length);

// --- 3. String Formats ---
// Zod provides dedicated format schemas for common string patterns.
// These are standalone schemas (not methods on z.string()).
// Expected output: each format schema validates a correct and incorrect value

console.log("\n--- String Formats ---");

// z.email()
console.log("email valid:", z.email().safeParse("user@example.com").success);
console.log("email invalid:", z.email().safeParse("not-an-email").success);

// z.uuid()
console.log("uuid valid:", z.uuid().safeParse("550e8400-e29b-41d4-a716-446655440000").success);
console.log("uuid invalid:", z.uuid().safeParse("not-a-uuid").success);

// z.url()
console.log("url valid:", z.url().safeParse("https://example.com").success);
console.log("url invalid:", z.url().safeParse("not a url").success);

// z.emoji()
console.log("emoji valid:", z.emoji().safeParse("😀").success);
console.log("emoji invalid:", z.emoji().safeParse("hello").success);

// z.nanoid()
console.log("nanoid valid:", z.nanoid().safeParse("V1StGXR8_Z5jdHi6B-myT").success);
console.log("nanoid invalid:", z.nanoid().safeParse("!!!").success);

// z.cuid()
console.log("cuid valid:", z.cuid().safeParse("cjld2cyuq0000t3rmniod1foy").success);
console.log("cuid invalid:", z.cuid().safeParse("123").success);

// z.cuid2()
console.log("cuid2 valid:", z.cuid2().safeParse("tz4a98xxat96iws9zmbrgj3a").success);
console.log("cuid2 invalid:", z.cuid2().safeParse("!!!").success);

// z.ulid()
console.log("ulid valid:", z.ulid().safeParse("01ARZ3NDEKTSV4RRFFQ69G5FAV").success);
console.log("ulid invalid:", z.ulid().safeParse("not-a-ulid").success);

// z.base64()
console.log("base64 valid:", z.base64().safeParse("SGVsbG8gV29ybGQ=").success);
console.log("base64 invalid:", z.base64().safeParse("not base64!!!").success);

// z.base64url()
console.log("base64url valid:", z.base64url().safeParse("SGVsbG8tV29ybGQ").success);
console.log("base64url invalid:", z.base64url().safeParse("has spaces here").success);

// z.hex()
console.log("hex valid:", z.hex().safeParse("deadbeef").success);
console.log("hex invalid:", z.hex().safeParse("xyz123").success);

// z.e164() — phone numbers
console.log("e164 valid:", z.e164().safeParse("+14155552671").success);
console.log("e164 invalid:", z.e164().safeParse("555-1234").success);

// z.jwt()
const sampleJwt =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U";
console.log("jwt valid:", z.jwt().safeParse(sampleJwt).success);
console.log("jwt invalid:", z.jwt().safeParse("not.a.jwt!").success);

// z.ipv4()
console.log("ipv4 valid:", z.ipv4().safeParse("192.168.1.1").success);
console.log("ipv4 invalid:", z.ipv4().safeParse("999.999.999.999").success);

// z.ipv6()
console.log("ipv6 valid:", z.ipv6().safeParse("::1").success);
console.log("ipv6 invalid:", z.ipv6().safeParse("not-ipv6").success);

// z.mac()
console.log("mac valid:", z.mac().safeParse("00:1B:44:11:3A:B7").success);
console.log("mac invalid:", z.mac().safeParse("not-a-mac").success);

// z.cidrv4()
console.log("cidrv4 valid:", z.cidrv4().safeParse("192.168.0.0/24").success);
console.log("cidrv4 invalid:", z.cidrv4().safeParse("192.168.0.0").success);

// z.cidrv6()
console.log("cidrv6 valid:", z.cidrv6().safeParse("::1/128").success);
console.log("cidrv6 invalid:", z.cidrv6().safeParse("::1").success);

// z.hash("sha256")
const sha256Hash = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
console.log("hash sha256 valid:", z.hash("sha256").safeParse(sha256Hash).success);
console.log("hash sha256 invalid:", z.hash("sha256").safeParse("tooshort").success);

// z.iso.date()
console.log("iso.date valid:", z.iso.date().safeParse("2024-01-15").success);
console.log("iso.date invalid:", z.iso.date().safeParse("01/15/2024").success);

// z.iso.time()
console.log("iso.time valid:", z.iso.time().safeParse("13:45:30").success);
console.log("iso.time invalid:", z.iso.time().safeParse("1:45 PM").success);

// z.iso.datetime()
console.log("iso.datetime valid:", z.iso.datetime().safeParse("2024-01-15T13:45:30Z").success);
console.log("iso.datetime invalid:", z.iso.datetime().safeParse("Jan 15, 2024").success);

// z.iso.duration()
console.log("iso.duration valid:", z.iso.duration().safeParse("P3Y6M4DT12H30M5S").success);
console.log("iso.duration invalid:", z.iso.duration().safeParse("3 years").success);

// --- 4. Email Customization ---
// z.email() can be customized with different regex patterns.
// Zod exposes built-in email regexes via z.regexes.
// Expected output: different email patterns accept or reject various formats

console.log("\n--- Email Customization ---");

// Custom email pattern
const strictEmail = z.email({ pattern: /^[a-z]+@[a-z]+\.[a-z]+$/ });
console.log("custom pattern 'user@test.com':", strictEmail.safeParse("user@test.com").success);
console.log("custom pattern 'User@Test.Com':", strictEmail.safeParse("User@Test.Com").success);

// Built-in email regexes
console.log("\nBuilt-in email regexes:");
console.log("z.regexes.email:", z.regexes.email);
console.log("z.regexes.html5Email:", z.regexes.html5Email);

// Using built-in regex patterns
const html5Email = z.email({ pattern: z.regexes.html5Email });
console.log("\nhtml5Email 'user@example.com':", html5Email.safeParse("user@example.com").success);

const rfc5322Email = z.email({ pattern: z.regexes.rfc5322Email });
console.log(
  "rfc5322Email 'user@example.com':",
  rfc5322Email.safeParse("user@example.com").success,
);

const unicodeEmail = z.email({ pattern: z.regexes.unicodeEmail });
console.log(
  "unicodeEmail 'ñoño@example.com':",
  unicodeEmail.safeParse("ñoño@example.com").success,
);

// --- 5. UUID Versions ---
// Zod supports UUID validation with version-specific options.
// Shorthand helpers: z.uuidv4(), z.uuidv7(), z.guid().
// Expected output: UUID schemas validate version-specific UUIDs correctly

console.log("\n--- UUID Versions ---");

// z.uuid() — any version
const anyUuid = z.uuid();
console.log("uuid any version:", anyUuid.safeParse("550e8400-e29b-41d4-a716-446655440000").success);

// z.uuid({ version: "v4" }) — only v4
const uuidV4Only = z.uuid({ version: "v4" });
console.log(
  "uuid v4 with v4 input:",
  uuidV4Only.safeParse("f47ac10b-58cc-4372-a567-0e02b2c3d479").success,
);

// z.uuidv4() — shorthand for v4
const v4 = z.uuidv4();
console.log("uuidv4() valid:", v4.safeParse("f47ac10b-58cc-4372-a567-0e02b2c3d479").success);

// z.uuidv7() — shorthand for v7
const v7 = z.uuidv7();
console.log("uuidv7() with v7 input:", v7.safeParse("01932c07-209c-7340-b5fb-4cad9c1f5122").success);

// z.guid() — Microsoft GUID format (case-insensitive, allows braces)
const guid = z.guid();
console.log("guid lowercase:", guid.safeParse("550e8400-e29b-41d4-a716-446655440000").success);
console.log("guid uppercase:", guid.safeParse("550E8400-E29B-41D4-A716-446655440000").success);

// --- 6. URL Options ---
// z.url() supports options for hostname validation, protocol restrictions,
// and normalization. z.httpUrl() and z.hostname() are also available.
// Expected output: URL schemas with various options validate or reject URLs

console.log("\n--- URL Options ---");

// Basic URL validation
console.log("url https:", z.url().safeParse("https://example.com").success);
console.log("url ftp:", z.url().safeParse("ftp://files.example.com").success);

// Protocol restriction
const httpsOnly = z.url({ protocol: /^https$/ });
console.log("\nhttpsOnly 'https://example.com':", httpsOnly.safeParse("https://example.com").success);
console.log("httpsOnly 'http://example.com':", httpsOnly.safeParse("http://example.com").success);

// Hostname restriction
const myDomain = z.url({ hostname: /\.example\.com$/ });
console.log(
  "\nhostname 'https://api.example.com/path':",
  myDomain.safeParse("https://api.example.com/path").success,
);
console.log("hostname 'https://evil.com':", myDomain.safeParse("https://evil.com").success);

// z.regexes.domain
console.log("\nz.regexes.domain:", z.regexes.domain);

// z.httpUrl() — shorthand for http/https only
const httpUrl = z.httpUrl();
console.log("\nhttpUrl 'https://example.com':", httpUrl.safeParse("https://example.com").success);
console.log("httpUrl 'ftp://example.com':", httpUrl.safeParse("ftp://example.com").success);

// z.hostname()
console.log("\nhostname 'example.com':", z.hostname().safeParse("example.com").success);
console.log("hostname 'not a hostname!':", z.hostname().safeParse("not a hostname!").success);

// --- 7. ISO Datetime Options ---
// z.iso.datetime() supports options for offset handling, local datetimes,
// and precision constraints.
// Expected output: datetime schemas with different options accept or reject formats

console.log("\n--- ISO Datetime Options ---");

// Default — requires timezone offset (Z or ±HH:MM)
const dtDefault = z.iso.datetime();
console.log("datetime with Z:", dtDefault.safeParse("2024-01-15T13:45:30Z").success);
console.log("datetime with offset:", dtDefault.safeParse("2024-01-15T13:45:30+05:30").success);
console.log("datetime local (no offset):", dtDefault.safeParse("2024-01-15T13:45:30").success);

// offset: true — requires an offset (non-Z)
const dtOffset = z.iso.datetime({ offset: true });
console.log(
  "\noffset:true with +05:30:",
  dtOffset.safeParse("2024-01-15T13:45:30+05:30").success,
);
console.log("offset:true with Z:", dtOffset.safeParse("2024-01-15T13:45:30Z").success);

// local: true — allows datetimes without offset
const dtLocal = z.iso.datetime({ local: true });
console.log("\nlocal:true without offset:", dtLocal.safeParse("2024-01-15T13:45:30").success);
console.log("local:true with Z:", dtLocal.safeParse("2024-01-15T13:45:30Z").success);

// precision — exact fractional second digits
const dtPrecision3 = z.iso.datetime({ precision: 3 });
console.log("\nprecision:3 with .123:", dtPrecision3.safeParse("2024-01-15T13:45:30.123Z").success);
console.log("precision:3 with .12:", dtPrecision3.safeParse("2024-01-15T13:45:30.12Z").success);
console.log("precision:3 no fraction:", dtPrecision3.safeParse("2024-01-15T13:45:30Z").success);

// --- 8. ISO Date and Time ---
// Standalone z.iso.date() and z.iso.time() schemas for validating
// date-only and time-only strings. z.iso.time() supports a precision option.
// Expected output: date and time schemas validate their respective formats

console.log("\n--- ISO Date and Time ---");

// z.iso.date() — YYYY-MM-DD format
const isoDate = z.iso.date();
console.log("date '2024-01-15':", isoDate.safeParse("2024-01-15").success);
console.log("date '2024-13-01':", isoDate.safeParse("2024-13-01").success);
console.log("date '01/15/2024':", isoDate.safeParse("01/15/2024").success);

// z.iso.time() — HH:MM:SS format
const isoTime = z.iso.time();
console.log("\ntime '13:45:30':", isoTime.safeParse("13:45:30").success);
console.log("time '13:45:30.123':", isoTime.safeParse("13:45:30.123").success);
console.log("time '25:00:00':", isoTime.safeParse("25:00:00").success);

// z.iso.time() with precision
const timePrecision3 = z.iso.time({ precision: 3 });
console.log("\ntime precision:3 '13:45:30.123':", timePrecision3.safeParse("13:45:30.123").success);
console.log("time precision:3 '13:45:30':", timePrecision3.safeParse("13:45:30").success);
console.log("time precision:3 '13:45:30.1':", timePrecision3.safeParse("13:45:30.1").success);

// --- 9. IP, CIDR, MAC ---
// Network-related format schemas: z.ipv4(), z.ipv6(), z.cidrv4(),
// z.cidrv6(), and z.mac() with delimiter options.
// Expected output: network format schemas validate various address formats

console.log("\n--- IP, CIDR, MAC ---");

// z.ipv4()
console.log("ipv4 '10.0.0.1':", z.ipv4().safeParse("10.0.0.1").success);
console.log("ipv4 '256.1.1.1':", z.ipv4().safeParse("256.1.1.1").success);

// z.ipv6()
console.log("\nipv6 '2001:db8::1':", z.ipv6().safeParse("2001:db8::1").success);
console.log("ipv6 'fe80::1%eth0':", z.ipv6().safeParse("fe80::1%eth0").success);

// z.cidrv4()
console.log("\ncidrv4 '10.0.0.0/8':", z.cidrv4().safeParse("10.0.0.0/8").success);
console.log("cidrv4 '10.0.0.0/33':", z.cidrv4().safeParse("10.0.0.0/33").success);

// z.cidrv6()
console.log("\ncidrv6 '2001:db8::/32':", z.cidrv6().safeParse("2001:db8::/32").success);
console.log("cidrv6 '2001:db8::/129':", z.cidrv6().safeParse("2001:db8::/129").success);

// z.mac() — default colon delimiter
console.log("\nmac colon '00:1B:44:11:3A:B7':", z.mac().safeParse("00:1B:44:11:3A:B7").success);

// z.mac() with delimiter option
const macDash = z.mac({ delimiter: "-" });
console.log("mac dash '00-1B-44-11-3A-B7':", macDash.safeParse("00-1B-44-11-3A-B7").success);
console.log("mac dash '00:1B:44:11:3A:B7':", macDash.safeParse("00:1B:44:11:3A:B7").success);

const macDot = z.mac({ delimiter: "." });
console.log("mac dot '001B.4411.3AB7':", macDot.safeParse("001B.4411.3AB7").success);

// --- 10. JWT and Hash ---
// z.jwt() supports algorithm restrictions. z.hash() supports different
// hash algorithms and encoding options.
// Expected output: JWT and hash schemas validate tokens and hashes

console.log("\n--- JWT and Hash ---");

// z.jwt() — basic validation
const basicJwt =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U";
console.log("jwt basic:", z.jwt().safeParse(basicJwt).success);

// z.jwt({ alg: "HS256" }) — algorithm restriction
const hs256Jwt = z.jwt({ alg: "HS256" });
console.log("jwt alg:HS256 (HS256 token):", hs256Jwt.safeParse(basicJwt).success);

// JWT with RS256 header
const rs256Token =
  "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dummysignature";
console.log("jwt alg:HS256 (RS256 token):", hs256Jwt.safeParse(rs256Token).success);

// z.hash("sha256") — 64 hex characters
const sha256 = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
console.log("\nhash sha256 valid:", z.hash("sha256").safeParse(sha256).success);
console.log("hash sha256 too short:", z.hash("sha256").safeParse("abc123").success);

// z.hash("md5") — 32 hex characters
const md5 = "d41d8cd98f00b204e9800998ecf8427e";
console.log("hash md5 valid:", z.hash("md5").safeParse(md5).success);

// z.hash("sha512") — 128 hex characters
const sha512 =
  "cf83e1357eefb8bdf1542850d66d8007d620e4050b5715dc83f4a921d36ce9ce47d0d13c5d85f2b0ff8318d2877eec2f63b931bd47417a81a538327af927da3e";
console.log("hash sha512 valid:", z.hash("sha512").safeParse(sha512).success);

// --- 11. Custom Formats ---
// Define your own string format schemas using z.stringFormat().
// Accepts a name and either a validator function or a regex.
// Expected output: custom format schemas validate strings according to provided logic

console.log("\n--- Custom Formats ---");

// Custom format with a regex
const slug = z.stringFormat("slug", /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
console.log("slug 'hello-world':", slug.safeParse("hello-world").success);
console.log("slug 'Hello World':", slug.safeParse("Hello World").success);
console.log("slug 'my-post-123':", slug.safeParse("my-post-123").success);

// Custom format with a validator function
const palindrome = z.stringFormat("palindrome", (str) => {
  const cleaned = str.toLowerCase().replace(/[^a-z0-9]/g, "");
  return cleaned === cleaned.split("").reverse().join("");
});
console.log("\npalindrome 'racecar':", palindrome.safeParse("racecar").success);
console.log("palindrome 'hello':", palindrome.safeParse("hello").success);
console.log(
  "palindrome 'A man a plan a canal Panama':",
  palindrome.safeParse("A man a plan a canal Panama").success,
);

// --- 12. Template Literals ---
// Zod supports template literal types via z.templateLiteral().
// Pass an array of literal strings and schemas that define the template shape.
// Expected output: template literal schemas validate strings matching the pattern

console.log("\n--- Template Literals ---");

// Basic template literal: "hello, <string>!"
const greeting = z.templateLiteral(["hello, ", z.string(), "!"]);
console.log("template 'hello, world!':", greeting.safeParse("hello, world!").success);
console.log("template 'hello, Zod!':", greeting.safeParse("hello, Zod!").success);
console.log("template 'goodbye, world!':", greeting.safeParse("goodbye, world!").success);

// Template with number
const userId = z.templateLiteral(["user-", z.number()]);
console.log("\ntemplate 'user-123':", userId.safeParse("user-123").success);
console.log("template 'user-abc':", userId.safeParse("user-abc").success);

// Template with enum-like literal union
const status = z.templateLiteral(["status:", z.literal("active").or(z.literal("inactive"))]);
console.log("\ntemplate 'status:active':", status.safeParse("status:active").success);
console.log("template 'status:inactive':", status.safeParse("status:inactive").success);
console.log("template 'status:unknown':", status.safeParse("status:unknown").success);

// Template with multiple dynamic parts
const coordinate = z.templateLiteral(["(", z.number(), ",", z.number(), ")"]);
console.log("\ntemplate '(10,20)':", coordinate.safeParse("(10,20)").success);
console.log("template '(3.14,2.71)':", coordinate.safeParse("(3.14,2.71)").success);
console.log("template '(a,b)':", coordinate.safeParse("(a,b)").success);
