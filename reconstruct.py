import json
import os
import glob

transcript_path = r"C:\Users\10090\.gemini\antigravity\brain\1f085e8c-8c38-4ab6-b3e8-1b03a0ecd531\.system_generated\logs\transcript_full.jsonl"
target_dir = r"D:\AI\app\travelsphere"

files_written = {}

with open(transcript_path, 'r', encoding='utf-8') as f:
    for line in f:
        try:
            entry = json.loads(line)
            if entry.get("source") == "MODEL" and "tool_calls" in entry:
                for tool in entry["tool_calls"]:
                    # Handle both native and mcp tool names
                    if "write_to_file" in tool.get("name", ""):
                        args = tool.get("args", {})
                        # Support parsing stringified JSON args
                        if isinstance(args, str):
                            try:
                                args = json.loads(args)
                            except:
                                pass
                        
                        target_file = args.get("TargetFile", "").strip('"').strip("'")
                        content = args.get("CodeContent", "")
                        
                        if target_file and "travelsphere" in target_file.lower():
                            if isinstance(content, str):
                                files_written[target_file] = content
        except Exception as e:
            pass

print(f"Found {len(files_written)} files to restore.")

for path, content in files_written.items():
    if content.startswith('"') and content.endswith('"'):
        try:
            content = json.loads(content)
        except:
            pass
            
    # Normalize path separator
    path = path.replace("/", "\\")
    if "reconstruct.py" in path:
        continue

    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"Restored: {path}")

print("Restoration complete.")
