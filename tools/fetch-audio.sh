#!/usr/bin/env bash
# Fetch the speech collections of Iranian varieties into research/audio/ (git-ignored; about 7 GB).
# Uses a Hugging Face token from ~/.cache/huggingface/token when there is one.
set -uo pipefail
A=research/audio; mkdir -p $A
TOK=""; [ -f ~/.cache/huggingface/token ] && TOK=$(cat ~/.cache/huggingface/token)
hf() {   # hf <dataset> <folder>
  local d=$1 out=$A/$2; mkdir -p "$out"
  curl -s ${TOK:+-H "Authorization: Bearer $TOK"} "https://huggingface.co/api/datasets/$d/tree/main?recursive=true" |
  python3 -c 'import json,sys; [print(x["path"]) for x in json.load(sys.stdin) if x["type"]=="file"]' | while read -r f; do
    [ -s "$out/$f" ] && continue; mkdir -p "$out/$(dirname "$f")"
    curl -sfL --retry 3 ${TOK:+-H "Authorization: Bearer $TOK"} -o "$out/$f" "https://huggingface.co/datasets/$d/resolve/main/$f" || echo "fail $d $f"
  done
  echo "$d → $out ($(du -sh "$out" | cut -f1))"
}
hf razhan/DOLMA-speech dolma-speech            # CC BY 4.0: Gilaki, Mazandarani, Zazaki, Talysh, Laki, Central Kurdish
hf razhan/hawrami_speech hawrami-speech        # CC BY 4.0
hf stronganchor/zazaki-genc-speech zazaki-genc # CC0
hf SinaAhmadi/CORDI cordi                      # CC BY-SA 4.0: Central Kurdish dialects
# WOWA (Bamberg, CC BY 4.0): the Iranian varieties
B=https://fd-repo.uni-bamberg.de/api/records/gyws0-g4218/files; mkdir -p $A/wowa
for v in kurdish_southern+bijar tati_hazarrudi zazaki_siwereg zazaki_cewlig persian_new vafsi_gurchani kurdish_northern+mus kurdish_central+sanandaj kurdish_northern+ankara gorani_gawraju bashkardi_southern bashkardi_northern balochi_koroshi balochi_turkmen balochi_coastal; do
  f=wowa_iran_${v}__sources-wav.zip; [ -s "$A/wowa/$f" ] || curl -sfL --retry 3 -o "$A/wowa/$f" "$B/$f/content" || echo "fail $f"
done
echo "wowa → $(du -sh $A/wowa | cut -f1)"
