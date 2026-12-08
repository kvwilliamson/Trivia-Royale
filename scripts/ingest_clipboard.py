import glob, json, os, re, subprocess, sys

def read_clipboard() -> str:
    if sys.platform == "darwin":
        res = subprocess.run(["pbpaste"], capture_output=True, text=True)
        if res.returncode == 0:
            return res.stdout
    for cmd in (["xclip", "-selection", "clipboard", "-o"], ["xsel", "--clipboard", "--output"]):
        try:
            res = subprocess.run(cmd, capture_output=True, text=True)
            if res.returncode == 0:
                return res.stdout
        except FileNotFoundError:
            continue
    raise RuntimeError("Could not read clipboard (pbpaste/xclip/xsel unavailable).")

def extract_json_text(raw_text: str) -> str:
    s = raw_text.strip()
    fenced = re.findall(r"```(?:json)?\s*([\s\S]*?)\s*```", s, flags=re.IGNORECASE)
    if fenced:
        return fenced[0].strip()
    start = s.find("[")
    end = s.rfind("]")
    if start != -1 and end != -1 and end >= start:
        return s[start:end + 1]
    return s

def main() -> int:
    clip = read_clipboard()
    if not clip.strip():
        print("ERROR: Clipboard is empty.", file=sys.stderr)
        return 1

    payload_str = extract_json_text(clip)
    try:
        items = json.loads(payload_str)
    except json.JSONDecodeError as exc:
        print(f"ERROR: Clipboard does not contain valid JSON: {exc}", file=sys.stderr)
        return 1

    if not isinstance(items, list) or not items:
        print("ERROR: Expected a non-empty JSON array in clipboard.", file=sys.stderr)
        return 1

    os.makedirs("tmp", exist_ok=True)
    staged_path = "tmp/clipboard_batch.json"
    with open(staged_path, "w", encoding="utf-8") as f:
        json.dump(items, f, indent=2, ensure_ascii=False)

    by_type = {}
    for row in items:
        if isinstance(row, dict):
            qt = row.get("question_type", "unknown")
            by_type.setdefault(qt, []).append(row)

    print(f"Read {len(items)} items from clipboard -> {staged_path}")
    for qt, rows in sorted(by_type.items()):
        part_path = f"tmp/clip_{qt}.json"
        with open(part_path, "w", encoding="utf-8") as f:
            json.dump(rows, f, indent=2, ensure_ascii=False)
        print(f"  {qt}: {len(rows)} items -> {part_path}")

        if os.path.exists("tmp/loop.py"):
            cmd = [sys.executable, "tmp/loop.py", "ingest", "--format", qt, "--file", part_path]
            print("Running:", " ".join(cmd))
            res = subprocess.run(cmd)
            if res.returncode != 0:
                print(f"ERROR: tmp/loop.py exited with {res.returncode} on {part_path}", file=sys.stderr)
                return res.returncode

    if not os.path.exists("tmp/loop.py"):
        candidates = [
            p for p in sorted(set(
                glob.glob("data/**/*bank*.json", recursive=True)
                + glob.glob("data/**/*questions*.json", recursive=True)
                + glob.glob("**/*bank*.json", recursive=True)
            ))
            if "node_modules" not in p and ".venv" not in p and not p.startswith("tmp/")
        ]
        if not candidates:
            print("ERROR: No target bank JSON found outside tmp/.", file=sys.stderr)
            return 1
        target = candidates[0]
        with open(target, encoding="utf-8") as f:
            bank_data = json.load(f)
        if isinstance(bank_data, dict) and isinstance(bank_data.get("questions"), list):
            bank_data["questions"].extend(items)
            new_len = len(bank_data["questions"])
        elif isinstance(bank_data, list):
            bank_data.extend(items)
            new_len = len(bank_data)
        else:
            print(f"ERROR: Unsupported JSON structure in {target}", file=sys.stderr)
            return 1
        with open(target, "w", encoding="utf-8") as f:
            json.dump(bank_data, f, indent=2, ensure_ascii=False)
        print(f"Appended {len(items)} items directly into {target} (total={new_len}).")

    return 0

if __name__ == "__main__":
    sys.exit(main())
