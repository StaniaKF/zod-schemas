# Teaching Assistant

A simple LLM-powered teaching assistant for Zod schemas. It uses the OpenAI API and a Gradio chat interface to answer questions about Zod, referencing the learning notebooks in this repository.

## How It Works

When the script starts, it reads all the Jupyter notebooks from the `../notebooks` folder and injects their content directly into the system prompt. This gives the model full access to the learning material so it can answer questions and point you to specific notebook cells.

This is a simple "pre-load everything into the prompt" approach. The model receives all notebook content upfront in a single system message — no file browsing, no retrieval, no tool use.

A more advanced version with on-demand file reading (tool-use loop), similar to how IDE agents like Kiro work, is planned for later as I learn more about LLMs and agents.

## Prerequisites

- Python 3.11+
- [uv](https://docs.astral.sh/uv/getting-started/installation/)
- An OpenAI API key (or a LiteLLM proxy endpoint)

## Setup

1. Create a `.env` file in this directory:

   ```
   OPENAI_API_KEY=your-key-here
   OPENAI_API_BASE=https://api.openai.com/v1
   ```

   If you're using a LiteLLM proxy, set `OPENAI_API_BASE` to your proxy URL.

2. Install dependencies:

   ```bash
   uv sync
   ```

## Running

```bash
uv run python main.py
```

This will open a browser window with a Gradio chat interface where you can ask questions about Zod schemas. The assistant will answer using the notebook content and reference specific notebooks and cell numbers.
