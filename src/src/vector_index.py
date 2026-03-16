import json
import os
import torch
import faiss
import numpy as np
from sentence_transformers import SentenceTransformer

KNOWLEDGE_PATH = "knowledge_base/master_harvested_chunks.json"
INDEX_PATH = "knowledge_base/master_legal_index.faiss"
METADATA_PATH = "knowledge_base/master_legal_metadata.json"
MODEL_NAME = "all-MiniLM-L6-v2"

def create_index():
    if not os.path.exists(KNOWLEDGE_PATH):
        print("Error: Master harvested JSON not found.")
        return

    print(f"Loading knowledge from {KNOWLEDGE_PATH}...")
    with open(KNOWLEDGE_PATH, 'r') as f:
        data = json.load(f)

    print(f"Loading embedding model: {MODEL_NAME}...")
    model = SentenceTransformer(MODEL_NAME)
    
    metadata = []
    contents = []
    for item in data:
        contents.append(item.get('content', ''))
        metadata.append({
            "source": item.get('source', 'Unknown'),
            "title": item.get('title', 'Unknown')
        })
    
    # Filter out empty content
    valid_contents = []
    valid_metadata = []
    for c, m in zip(contents, metadata):
        if c.strip():
            valid_contents.append(c)
            valid_metadata.append(m)
            
    if not valid_contents:
        print("No valid content to index.")
        return

    print(f"Generating embeddings for {len(valid_contents)} valid fragments...")
    
    # Batch processing for huge collections
    batch_size = 512
    embeddings_list = []
    for i in range(0, len(valid_contents), batch_size):
        batch = valid_contents[i:i + batch_size]
        print(f"Processing batch {i//batch_size + 1}/{len(valid_contents)//batch_size + 1}")
        batch_embeddings = model.encode(batch)
        embeddings_list.append(batch_embeddings)
        
    embeddings = np.vstack(embeddings_list).astype('float32')

    print("Building FAISS index...")
    dimension = embeddings.shape[1]
    index = faiss.IndexFlatL2(dimension)
    index.add(embeddings)

    print(f"Saving vector index to {INDEX_PATH}...")
    faiss.write_index(index, INDEX_PATH)
    
    print(f"Saving metadata to {METADATA_PATH}...")
    with open(METADATA_PATH, 'w', encoding='utf-8') as f:
        json.dump(valid_metadata, f, indent=2)
        
    print("✅ Indexing Complete!")

if __name__ == "__main__":
    create_index()
