"""Shared validation and monthly files for the cs.CV announcement archive."""
from collections import defaultdict
from datetime import date, timedelta, timezone
from hashlib import sha256
from pathlib import Path
import json
import re

KST = timezone(timedelta(hours=9))
ROOT = Path('data')
PAPERS = ROOT / 'papers'
META = ROOT / 'checked.json'
KINDS = ('new', 'cross', 'replace', 'replace-cross')
EMAIL = re.compile(r'[\w.+-]+@[\w.-]+\.[^\W\d_]{2,}\b', re.I)
UNSAFE = re.compile(r'(?:slack\.com|zapier\.com|Message TS:|xox[baprs]-|<@U[A-Z0-9]{7,}>|[\x00-\x08\x0b\x0c\x0e-\x1f])', re.I)


def clean(text):
    text = ' '.join(text.split())
    text = re.sub(r'\{[^{}@]{1,100}\}@[\w.-]+\.[a-zA-Z]{2,}', '[contact omitted]', text)
    return EMAIL.sub('[contact omitted]', text)


def validate(p):
    if set(p) != {'id', 'd', 't', 'v', 'k', 'b'}:
        raise ValueError('Unexpected announcement fields')
    if not re.fullmatch(r'\d{4}\.\d{4,5}', p['id']) or type(p['v']) is not int or p['v'] < 1:
        raise ValueError('Invalid paper ID or version')
    if p['k'] not in KINDS or date.fromisoformat(p['d']).isoformat() != p['d']:
        raise ValueError('Invalid announcement type or date')
    for key in ('t', 'b'):
        if not isinstance(p[key], str) or not p[key].strip() or UNSAFE.search(p[key]) or EMAIL.search(p[key]):
            raise ValueError(f"Invalid {key} in {p['id']}v{p['v']}")


def order(p):
    return p['d'], p['id'], p['v'], p['k']


def encode(p):
    return (json.dumps(p, ensure_ascii=False, separators=(',', ':')) + '\n').encode('utf8')


def atomic_write(file, content):
    if file.exists() and file.read_bytes() == content:
        return
    temp = file.with_suffix('.tmp')
    temp.write_bytes(content)
    temp.replace(file)


def iter_papers():
    for file in sorted(PAPERS.glob('????-??.jsonl'), reverse=True):
        with file.open(encoding='utf8') as stream:
            for line in stream:
                p = json.loads(line)
                if p['d'][:7] != file.stem:
                    raise ValueError(f'Month mismatch for {file}')
                yield p


def store(rows, meta):
    PAPERS.mkdir(exist_ok=True, parents=True)
    months = defaultdict(list)
    for p in rows:
        validate(p)
        months[p['d'][:7]].append(p)
    if not months or set(f.stem for f in PAPERS.glob('*.jsonl')) - months.keys():
        raise ValueError('Refusing to remove archived months')
    for month, items in months.items():
        blob = b''.join(map(encode, sorted(items, key=order, reverse=True)))
        atomic_write(PAPERS / (month + '.jsonl'), blob)
    atomic_write(META, encode(meta))


def verify_snapshot():
    manifest = json.loads(Path('snapshot.json').read_bytes())
    total = 0
    for item in manifest['files']:
        file = PAPERS / item['name']
        # New announcements sort before the original snapshot in the last month.
        raw = file.read_bytes().replace(b'\r\n', b'\n')
        # Backfilled listing dates can interleave with the original Slack
        # snapshot. Exclude only the explicitly recorded supplemental rows.
        if file.name == '2026-12.jsonl':
            extra = set(Path('december-supplement.txt').read_text().splitlines())
            raw = b''.join(line for line in raw.splitlines(keepends=True)
                           if sha256(line).hexdigest() not in extra)
        original = raw[-item['bytes']:]
        if len(original) != item['bytes'] or sha256(original).hexdigest() != item['sha256']:
            raise ValueError(f'Historical record changed in {file}')
        total += original.count(b'\n')
    if total != manifest['notices']:
        raise ValueError('Incomplete historical snapshot')


if __name__ == '__main__':
    verify_snapshot()
    ids, versions = set(), set()
    prev = None
    n = 0
    for item in iter_papers():
        validate(item)
        if prev and order(item) >= prev:
            raise ValueError(f"Duplicate or out-of-order notice for {item['id']}")
        prev = order(item)
        ids.add(item['id'])
        versions.add((item['id'], item['v']))
        n += 1
    print(f'Archive OK: {n:,} notices, {len(ids):,} IDs, {len(versions):,} versions')
