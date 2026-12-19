"""Run a command you have reviewed locally. Save stdout for the homework viewer."""
import json
import platform
import shlex
import subprocess
import sys
from pathlib import Path

QUESTION = "QUESTION_ID"


def main():
    if len(sys.argv) < 2:
        raise SystemExit("Pass the program and its arguments after this script.")
    cmd = sys.argv[1:]
    with subprocess.Popen(cmd, stdout=subprocess.PIPE) as child:
        raw = child.stdout.read(24001)
        if len(raw) > 24000:
            child.kill()
            raise SystemExit("Output exceeds 24 KB. Choose a smaller run or import a text excerpt.")
        status = child.wait()
    output = raw.decode("utf-8", errors="replace")
    print(output)
    if status or not output.strip():
        raise SystemExit("Expected a successful command with text on stdout.")
    report = dict(id=QUESTION, environment=platform.system()+" "+platform.release()+" "+platform.machine(),
                  command=shlex.join(cmd), status=status, output=output)
    target = Path(QUESTION+".json")
    i = 1
    while target.exists():
        i += 1
        target = Path(f"{QUESTION}-{i}.json")
    with target.open("x", encoding="utf-8") as dest:
        json.dump(report, dest, ensure_ascii=False)
    print("Saved", target)


if __name__ == "__main__":
    main()
