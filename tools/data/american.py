#!/usr/bin/env python3
"""Give the text of the data files American spelling: python3 tools/data/american.py FILE...  Titles and addresses of sources stay as printed."""
import json, re, sys
KEEP = {'url', 'title', 'licence', 'licenceUrl', 'attribution', 'id', 'kind', 'publisher', 'quote', 'file', 'files', 'image', 'from', 'to', 'layer', 'parent', 'ref', 'refs', 'status'}
WORDS = [(r'\b([Dd]ata)?([Cc])entre(s?)\b', lambda m: (m[1] or '') + m[2] + 'enter' + m[3]), (r'\b([Kk]ilo|[Mm]illi|[Cc]enti|[Nn]ano|[Mm]icro)?([Mm])etre(s?)\b', r'\1\2eter\3'), (r'\b([Ff])ibre(s?)\b', r'\1iber\2'), (r'\b([Ll])itre(s?)\b', r'\1iter\2'),
         (r'\b([Cc])olour(s|ed|ing)?\b', lambda m: m[1] + 'olor' + (m[2] or '')), (r'\b([Pp])rogramme(s?)\b', r'\1rogram\2'), (r'\b([Oo])rganisation(s?)\b', r'\1rganization\2'), (r'\b([Aa])rmoured\b', r'\1rmored'), (r'\b([Gg])rey\b', r'\1ray'),
         (r'\b([Ff])ulfilment\b', r'\1ulfillment'), (r'\b([Ll])abelled\b', r'\1abeled'), (r'\b([Aa])luminium\b', r'\1luminum'), (r'\b([Dd])efence\b', r'\1efense'), (r'\b([Tt])ravelling\b', r'\1raveling')]
def fix(v, key=''):
    if isinstance(v, dict): return {k: w if k in KEEP else fix(w, k) for k, w in v.items()}
    if isinstance(v, list): return [fix(w, key) for w in v]
    if isinstance(v, str) and '://' not in v and not re.fullmatch(r'[a-z0-9-]+', v):
        for a, b in WORDS: v = re.sub(a, b, v)
    return v
for f in sys.argv[1:]:
    raw = open(f).read(); old = json.loads(raw); new = fix(old)
    if new != old: open(f, 'w').write(json.dumps(new, ensure_ascii=False, separators=(',', ':') if '\n' not in raw.strip() else None, indent=None if '\n' not in raw.strip() else 1) + '\n'); print(f)
