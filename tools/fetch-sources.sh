#!/usr/bin/env bash
# Fetch again the large open datasets that are kept out of git (see .gitignore and each SOURCE.txt).
# Usage: tools/fetch-sources.sh   (from the repository root; needs curl, gunzip, node)
set -euo pipefail
S=research/sources
curl -sfL -o $S/iecor/iecor.zip https://codeload.github.com/lexibank/iecor/zip/refs/heads/master
curl -sfL -o $S/invisible-east/IEDC.json "https://zenodo.org/api/records/20490171/files/IEDC_01.06.2026.json/content"
# Wiktionary: the Iranian-language entries of the kaikki.org raw extract (about 2.5 GB compressed, streamed)
curl -sfL https://kaikki.org/dictionary/raw-wiktextract-data.jsonl.gz | gunzip | node -e '
const fs=require("fs"),rl=require("readline").createInterface({input:process.stdin}),out={},n={};
const IR=/^(fa|fa-cls|fa-ira|prs|tg|ps|ku|kmr|ckb|sdh|lki|hac|zza|diq|kiu|bal|bgp|bcc|os|glk|mzn|tly|ttt|jdt|tks|lrc|luz|bqi|haz|aiq|wbl|sgh|srh|yah|isk|sgl|mnj|ydg|yai|prc|oru|peo|ae|ave|pal|xpr|sog|xbc|kho|xco|xsc|xln|txh|jpr|vaf|gbz|zum|lrl|bsg|smy|nyq|iir-pro|ku-pro|ira-.*|xme-.*)$/;
rl.on("line",l=>{if(l.indexOf("\"lang_code\"")<0)return;let d;try{d=JSON.parse(l)}catch(e){return}const c=d.lang_code;if(!IR.test(c))return;
(out[c]=out[c]||fs.createWriteStream(process.argv[1]+"/"+c+".jsonl")).write(l+"\n");n[c]=(n[c]||0)+1});
rl.on("close",()=>{Object.values(out).forEach(f=>f.end());fs.writeFileSync(process.argv[1]+"/counts.json",JSON.stringify(n,null,1))});' $S/kaikki
# PanLex word forms of the Iranian languages (CC0), the WOWA annotations (CC BY), ASJP and the Zaza-Gorani corpus
curl -sL "https://huggingface.co/datasets/lbourdois/panlex/resolve/main/panlex.csv" | awk -F';' 'NR==1 || $2 ~ /^(fas|pes|prs|tgk|pus|pbt|pbu|pst|kur|kmr|ckb|sdh|lki|hac|zza|diq|kiu|bal|bgp|bcc|bgn|oss|glk|mzn|tly|ttt|jdt|tks|lrc|luz|bqi|haz|aiq|wbl|sgh|srh|yah|isk|sgl|mnj|ydg|yai|prc|oru|peo|ave|pal|xpr|sog|xbc|kho|xco|xsc|xln|jpr|vaf|gbz|zum|lrl|bsg|smy|nyq|sdb|kfm|ntz|kgn|soj|tov|esh|sqo)$/' > $S/panlex/panlex-iranian.csv
curl -sfL -o $S/wowa/wowa__annotations.zip https://fd-repo.uni-bamberg.de/api/records/gyws0-g4218/files/wowa__annotations.zip/content
curl -sfL -o $S/asjp/asjp.zip https://codeload.github.com/lexibank/asjp/zip/HEAD
curl -sfL -o $S/zaza-gorani/ZazaGoraniCorpus.zip https://codeload.github.com/sinaahmadi/ZazaGoraniCorpus/zip/HEAD
curl -sfL -o $S/hindukush/hindukush.zip https://codeload.github.com/cldf-datasets/liljegrenhindukush/zip/HEAD
curl -sfL -o $S/ali-borealis/CB-Feyzollah-Taheri-raw.mp3 https://borealisdata.ca/api/access/datafile/133707
curl -sfL -o $S/ali-borealis/Khuzestan-Bahman-Alaeddin-Shaw-Chardah.mp3 https://borealisdata.ca/api/access/datafile/142424
echo done
