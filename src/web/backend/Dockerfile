# Use Python 3.11 Slim
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install system dependencies (for building Python packages)
RUN apt-get update && apt-get install -y \
    build-essential \
    libpq-dev \
    libgl1 \
    libglib2.0-0 \
    libmagic1 \
    poppler-utils \
    tesseract-ocr \
    && rm -rf /var/lib/apt/lists/*

# Install Core Dependencies
RUN pip install --no-cache-dir --upgrade pip setuptools wheel

# Copy requirements
COPY requirements.txt .

# Install requirements with binary preference to avoid deep resolution
RUN pip install --no-cache-dir --prefer-binary \
    fastapi uvicorn sqlalchemy psycopg2-binary pydantic python-multipart \
    python-dotenv psutil httpx openai langgraph langchain-openai \
    langchain-core langchain-community llama-index
RUN pip install --no-cache-dir --prefer-binary \
    presidio-analyzer presidio-anonymizer langchain-anthropic \
    faker transformers peft trl bitsandbytes datasets architecture \
    torch scipy sentencepiece mcp langgraph
RUN pip install --no-cache-dir --prefer-binary \
    llama-index-llms-openai llama-index-embeddings-openai \
    unstructured unstructured[pdf] chromadb llama-index-vector-stores-chroma \
    llama-index-embeddings-huggingface sentence-transformers \
    pi-heif python-magic nvidia-ml-py spacy faiss-cpu

RUN pip install --no-cache-dir asyncpg

# Copy the application code
COPY . .

# Expose port (Internal)
EXPOSE 8000

# Command to run the app
CMD ["python", "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
