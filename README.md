# Zod Learning Notebooks

A learning and practice project for [Zod](https://zod.dev) schema validation using Jupyter notebooks (with the Deno kernel) and TypeScript example files. Each notebook corresponds to a specific page from the Zod documentation, containing interactive, runnable examples sourced from that page.

**Notebooks** are the primary learning format — they combine explanatory markdown cells with executable code cells, enabling you to step through concepts interactively. **Example files** (`.ts`) serve as a secondary runnable reference that can be executed directly with `deno run`.

The project uses Deno as its sole runtime — no Node.js, package.json, or node_modules required.

## Prerequisites

- **Deno** >= 1.40 — [Install Deno](https://deno.com)
- **VS Code** with the [Jupyter extension](https://marketplace.visualstudio.com/items?itemName=ms-toolsai.jupyter) (recommended for notebooks)

## Setup Instructions

1. **Install Deno** from https://deno.com

2. **Install the Deno Jupyter kernel:**

   ```bash
   deno jupyter --install
   ```

3. **Verify your setup:**

   ```bash
   deno task verify
   ```

   This runs the introduction example file and confirms Zod imports resolve correctly.

## Using Notebooks (Primary)

1. Open the project in VS Code
2. Open any `.ipynb` file from the `notebooks/` directory
3. Select the **Deno** kernel from the kernel picker (top-right of the notebook editor)
4. Execute cells with **Shift+Enter** or press the arrow on the left of the cell or use **Run All** (at the top of the notebook) to execute the entire notebook

Each notebook starts with an import cell (`import { z } from "zod"`) and progresses through concepts with markdown explanations followed by executable code cells.

## Running Example Files (Secondary)

Run a single example file using a named task:

```bash
deno task example:basics
```

Run all example files sequentially:

```bash
deno task examples
```

Run a file directly:

```bash
deno run examples/02-basics.ts
```

## Content Overview

| # | Notebook | Example File | Source | Topics |
|---|----------|--------------|--------|--------|
| 01 | `01-introduction.ipynb` | `01-introduction.ts` | https://zod.dev/ | Core purpose, schema definition, type inference |
| 02 | `02-basics.ipynb` | `02-basics.ts` | https://zod.dev/basics | parse, safeParse, z.infer, z.input, z.output |
| 03 | `03-api.ipynb` | `03-api.ts` | https://zod.dev/api | Primitives, objects, arrays, unions, transforms, refinements, pipes, tuples, enums, records |
| 04 | `04-error-customization.ipynb` | `04-error-customization.ts` | https://zod.dev/error-customization | Error param, error maps, per-parse errors, global config, precedence |
| 05 | `05-error-formatting.ipynb` | `05-error-formatting.ts` | https://zod.dev/error-formatting | ZodError issues, treeifyError, prettifyError, flattenError |
| 06 | `06-metadata.ipynb` | `06-metadata.ts` | https://zod.dev/metadata | Registries, .register(), globalRegistry, .meta(), .describe() |
| 07 | `07-json-schema.ipynb` | `07-json-schema.ts` | https://zod.dev/json-schema | toJSONSchema, fromJSONSchema, targets, metadata, unrepresentable types |
| 08 | `08-codecs.ipynb` | `08-codecs.ts` | https://zod.dev/codecs | z.codec, decode, encode, invertCodec, composability, transform vs codec |

## File Structure

```
zod-schemas/
├── deno.json                          # Import map, tasks, compiler options
├── README.md                          # This file
├── notebooks/                         # Jupyter notebooks (primary format)
│   ├── 01-introduction.ipynb
│   ├── 02-basics.ipynb
│   ├── 03-api.ipynb
│   ├── 04-error-customization.ipynb
│   ├── 05-error-formatting.ipynb
│   ├── 06-metadata.ipynb
│   ├── 07-json-schema.ipynb
│   └── 08-codecs.ipynb
└── examples/                          # TypeScript example files (secondary format)
    ├── 01-introduction.ts
    ├── 02-basics.ts
    ├── 03-api.ts
    ├── 04-error-customization.ts
    ├── 05-error-formatting.ts
    ├── 06-metadata.ts
    ├── 07-json-schema.ts
    └── 08-codecs.ts
```

**Naming conventions:**
- Files are prefixed with numbers (`01-`, `02-`, etc.) matching the logical order of the Zod documentation
- Each notebook and example file maps 1:1 to a Zod documentation page
- Notebooks use `.ipynb` extension (Jupyter format with Deno kernel)
- Example files use `.ts` extension (standalone TypeScript scripts)

## Troubleshooting

| Symptom | Cause | Resolution |
|---------|-------|------------|
| `Module not found "zod"` | Import map in deno.json missing or malformed | Ensure deno.json has `"imports": { "zod": "npm:zod@^4.0.0" }` |
| `Jupyter kernel not found` | Deno kernel not installed | Run `deno jupyter --install` |
| Notebook cells not executing | Wrong kernel selected in VS Code | Select "Deno" kernel from the kernel picker |
| Deno version errors | Deno version too old | Upgrade to Deno 1.40+ from https://deno.land |
| Permission denied | Deno's security model blocking network access | Use `deno task` commands or add `--allow-net` flag |

## Resources

- [Zod Documentation](https://zod.dev/) — Official Zod documentation home
- [Zod Basics](https://zod.dev/basics) — Schema definition, parsing, type inference
- [Zod API](https://zod.dev/api) — Full schema type reference
- [Error Customization](https://zod.dev/error-customization) — Custom error messages
- [Error Formatting](https://zod.dev/error-formatting) — Error display utilities
- [Metadata](https://zod.dev/metadata) — Registries and schema metadata
- [JSON Schema](https://zod.dev/json-schema) — Zod ↔ JSON Schema conversion
- [Codecs](https://zod.dev/codecs) — Bidirectional transformations
- [Deno](https://deno.land) — Deno runtime
- [Deno Jupyter Kernel](https://docs.deno.com/runtime/reference/cli/jupyter/) — Deno kernel for Jupyter notebooks
