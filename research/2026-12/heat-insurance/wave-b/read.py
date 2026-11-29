#!/usr/bin/env python3
# Wave B helper: fetch a source once into _cache/ and print the sentences matching the given patterns, so every staged
# term is copied from text actually read.   python3 read.py <url> 'pattern;;pattern' [max]
import sys, re, html, subprocess, os
here = os.path.dirname(os.path.abspath(__file__)); cache = os.path.join(here, '_cache'); os.makedirs(cache, exist_ok=True)
url = sys.argv[1]; fn = os.path.join(cache, re.sub(r'\W', '_', url)[-80:])
if not os.path.exists(fn):
    subprocess.run(['curl', '-sL', '-m', '90', '-A', 'Mozilla/5.0', '-o', fn, url])
b = open(fn, 'rb').read() if os.path.exists(fn) else b''
if b[:5] == b'%PDF-':
    t = subprocess.run(['pdftotext', '-q', '-enc', 'UTF-8', fn, '-'], capture_output=True).stdout.decode('utf8', 'ignore')
else:
    t = html.unescape(re.sub(r'<[^>]+>', ' ', b.decode('utf8', 'ignore')))
t = re.sub(r'\s+', ' ', t)
print('LEN', len(t))
pats = sys.argv[2].split(';;'); mx = int(sys.argv[3]) if len(sys.argv) > 3 else 14; n = 0
for s in re.split(r'(?<=[.;])\s+', t):
    if any(re.search(p, s, re.I) for p in pats):
        print('-', s[:420]); n += 1
        if n >= mx: break
