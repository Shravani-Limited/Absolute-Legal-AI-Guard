import os
import glob
import json
import sys

def log(msg):
    print(msg)
    sys.stdout.flush()

def build_gigant_v4():
    base = '/home/ubuntu/DeployFlow-Guard'
    hf_raw_base = '/home/ubuntu/data/hf_raw'
    output = os.path.join(base, 'data/gigant_legal_corpus_v4.jsonl')
    
    sources = [
        os.path.join(base, 'data/hf_legal_uk_full.jsonl'),
        os.path.join(base, 'data/uk_caselaw_full_text.jsonl'),
        os.path.join(base, 'data/uk_statutes_full_text.jsonl'),
        os.path.join(base, 'data/uksi_ultimate/*.json'),
        os.path.join(base, 'data/uk_primary_ultimate/*.json'),
        os.path.join(base, 'data/devolution_ultimate/*.json'),
        os.path.join(base, 'data/realtime_updates/*.json'),
        os.path.join(base, 'data/hf_hansard_uk.jsonl'),
        os.path.join(base, 'data/hf_supreme_court_uk_raw.jsonl'),
        os.path.join(base, 'data/judgments_mass/*.jsonl'),
        os.path.join(base, 'data/law_books/*.jsonl'),
        # New HF Raw sources
        os.path.join(hf_raw_base, 'lex_files/*.jsonl'),
        os.path.join(hf_raw_base, 'pile_of_law/*.jsonl'),
        # Search results
        os.path.join(base, 'data/harvested_uk_statutes_search_*.jsonl')
    ]
    
    log("🏗️ Building Gigant Corpus V4...")
    total = 0
    with open(output, 'w') as f_out:
        for pattern in sources:
            for f_in_path in glob.glob(pattern):
                log(f"�� Merging: {f_in_path}")
                try:
                    with open(f_in_path, 'r') as f_in:
                        for line in f_in:
                            try:
                                d = json.loads(line)
                                # Detect text field
                                txt = ""
                                for k in ['text', 'full_text', 'content', 'body', 'judgment']:
                                    if d.get(k):
                                        txt = d[k]
                                        break
                                
                                if txt and len(txt.strip()) > 50:
                                    f_out.write(json.dumps({'text': txt.strip()}) + '\n')
                                    total += 1
                                    if total % 10000 == 0:
                                        log(f"✅ Progress: {total} records unified.")
                            except: pass
                except Exception as e:
                    log(f"⚠️ Error merging {f_in_path}: {e}")
                    
    log(f"✨ DONE. Gigant V4 complete with {total} records.")

if __name__ == '__main__':
    build_gigant_v4()
