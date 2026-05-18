import os
import json
from pathlib import Path
from dotenv import load_dotenv
from openai import OpenAI
import gradio as gr

MODEL = "gpt-4.1-mini"

load_dotenv(override=True)

client = OpenAI(
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url=os.getenv("OPENAI_API_BASE") # LiteLLM Proxy is OpenAI compatible, Read More: https://docs.litellm.ai/docs/proxy/user_keys
)

# Load notebook contents to provide as context to the LLM
NOTEBOOKS_DIR = Path(__file__).parent.parent / "notebooks"


def load_notebooks() -> str:
    """Read all .ipynb files from the notebooks folder and extract their content."""
    notebook_contents = []
    for notebook_path in sorted(NOTEBOOKS_DIR.glob("*.ipynb")):
        try:
            with open(notebook_path, "r", encoding="utf-8") as f:
                nb = json.load(f)
            cells_text = []
            for i, cell in enumerate(nb.get("cells", []), start=1):
                source = "".join(cell.get("source", []))
                cell_type = cell.get("cell_type", "code")
                cells_text.append(f"[Cell {i} ({cell_type})]:\n{source}")
            notebook_contents.append(
                f"--- Notebook: {notebook_path.name} ---\n" + "\n\n".join(cells_text)
            )
        except (json.JSONDecodeError, OSError):
            continue
    return "\n\n".join(notebook_contents)


notebooks_context = load_notebooks()

system_message = f"""
You are a helpful teaching assistant for Zod schemas that responds in markdown without code blocks.
When a user asks you a question about Zod schemas, use the notebook content provided below
to answer their question. Reference the specific notebook filename and cell number so the user
can find the relevant example (e.g. "See notebook 03b-api-strings.ipynb, Cell 5").

If you cannot find the relevant information in the notebooks, try to answer from your general knowledge
but let the user know the topic isn't covered in the provided materials.

--- NOTEBOOK REFERENCE MATERIAL ---
{notebooks_context}
--- END NOTEBOOK REFERENCE MATERIAL ---
"""

def create_enquiry(prompt: str):
    messages = [
        {"role": "system", "content": system_message}, 
        {"role": "user", "content": prompt}
    ]
    stream = client.chat.completions.create(
        model=MODEL, 
        messages=messages,
        stream=True
    )

    result = ""
    for chunk in stream:
        result += chunk.choices[0].delta.content or ""
        yield result

if __name__ == "__main__":
    
    example_message = "Tell me about how to extend a schema with a new field and create a new schema from it"
    # response = create_enquiry("tell me about how to extend a schema with a new field and create a new schema from it")
    # print(response)
    
    message_input = gr.Textbox(
        label="Ask your teaching assistant:", 
        info="Enter your enquiry", 
        lines=10
    )
    message_output = gr.Markdown(label="Response:")

    view = gr.Interface(
        fn=create_enquiry, 
        inputs=[message_input], 
        outputs=[message_output],
        examples=[example_message],
        flagging_mode="never"
    )
    
    view.launch(inbrowser=True)