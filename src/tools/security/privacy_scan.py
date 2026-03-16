import os
import sys
import argparse
import json
from pathlib import Path

# Add backend to path to reuse SecurityManager
backend_path = Path(__file__).parent.parent.parent / "web" / "backend"
sys.path.append(str(backend_path))

try:
    from security_core import SecurityManager
except ImportError as e:
    print(f"❌ Error: Could not import SecurityManager. Ensure you are in the project root and dependencies are installed.")
    print(f"Details: {e}")
    sys.exit(1)

def main():
    parser = argparse.ArgumentParser(description="Aegis Live Privacy Shield - PII Scanner")
    parser.add_argument("path", help="File or directory to scan")
    parser.add_argument("--format", choices=["text", "json"], default="text", help="Output format")
    parser.add_argument("--exclude", nargs="+", help="File patterns to exclude")
    args = parser.parse_args()

    sm = SecurityManager()
    
    print(f"🛡️ Aegis Privacy Shield: Scanning {args.path}...\n")
    
    results = {}
    
    target = Path(args.path)
    if target.is_file():
        files = [target]
    else:
        files = list(target.rglob("*"))

    for file_path in files:
        if file_path.is_dir() or ".git" in str(file_path):
            continue
            
        # Basic text file check
        if file_path.suffix not in [".txt", ".md", ".json", ".csv", ".py", ".ts", ".tsx", ".js", ".html"]:
            continue

        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
                
            masked, violations, risk = sm.mask(content)
            
            if violations:
                results[str(file_path)] = {
                    "violations": violations,
                    "risk": risk
                }
                if args.format == "text":
                    print(f"🚨 [RISK: {risk}] {file_path}")
                    print(f"   Entities detected: {', '.join(violations)}")
                    print("-" * 40)
        except Exception as e:
            # Skip binary or encoded files silently
            continue

    if args.format == "json":
        print(json.dumps(results, indent=2))
        
    if not results:
        print("✅ No PII leaks detected.")
    else:
        print(f"\n⚠️ Scan complete. Found leaks in {len(results)} files.")

if __name__ == "__main__":
    main()
