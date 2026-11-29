#!/bin/sh
# Short 2 (Blackbeard, Charleston): every line, three takes, the voice from its file; a pause between lines (ElevenLabs gives 429 back to back)
cd "$(dirname "$0")/../.."
python -c "import json; [print(i, v, t) for i, v, t in json.load(open('voice/blackbeard-charleston/lines.json', encoding='utf8'))]" | while read -r id vf text; do
  if [ -f "voice/blackbeard-charleston/$id/pick.json" ]; then echo "$id done already"; continue; fi
  n=$(printf '%s' "$text" | python -c "import sys; print(len(sys.stdin.read()) * 3)")
  VOICE_FILE=$vf timeout 600 python voice/el_line.py "voice/blackbeard-charleston/$id" "$text" "$n" < /dev/null || { echo "$id FAILED"; exit 1; }
  sleep 25
done
echo all done
