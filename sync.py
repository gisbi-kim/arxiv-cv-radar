"""Append unseen official cs.CV feed items to the checked local archive."""
from datetime import datetime
from email.utils import parsedate_to_datetime
from hashlib import sha256
from html import unescape
from pathlib import Path
from urllib.request import Request, urlopen
import json
import re
import xml.etree.ElementTree as ET
from archive import KST, atomic_write, clean, encode, iter_papers, store, validate, verify_snapshot

URL = 'https://rss.arxiv.org/rss/cs.CV'
SUMMARIES = Path('summaries.json')
BINDINGS = Path('data/summary-versions.json')


def parse(xml):
    channel = ET.fromstring(xml).find('channel')
    if channel is None or not (channel.findtext('title') or '').startswith('cs.CV '):
        raise ValueError('Not a cs.CV feed')
    day = parsedate_to_datetime(channel.findtext('pubDate')).astimezone(KST).date().isoformat()
    items = []
    for node in channel.findall('item'):
        raw = (node.findtext('description') or '').strip()
        m = re.fullmatch(r'arXiv:(\d{4}\.\d+)(?:v(\d+))?\s+Announce Type:\s*(\S+)\s+Abstract:\s*(.*)', raw, re.S)
        if not m:
            raise ValueError('Unexpected RSS item')
        pid, v, k, abstract = m.groups()
        if not v and k.startswith('replace'):
            raise ValueError('Cannot assume revision number for ' + pid)
        p = dict(id=pid, d=day, t=clean(unescape(node.findtext('title') or '')),
                 v=int(v or 1), k=k, b=clean(unescape(abstract)))
        validate(p)
        items.append(p)
    return day, items


def merge(rows, items):
    # Preserve repeated historical notices on different days. Re-reading an
    # RSS snapshot must never append another copy of an existing announcement.
    known = {(p['id'], p['v'], p['k']) for p in rows}
    added = 0
    for p in items:
        key = p['id'], p['v'], p['k']
        if key not in known:
            rows.append(p)
            known.add(key)
            added += 1
    return added


def keep_summary_versions(rows, items):
    """Bind an existing bilingual summary before a newer paper version arrives."""
    if not items or not SUMMARIES.exists():
        return
    incoming = {p['id'] for p in items if p['v'] > 1}
    if not incoming:
        return
    old = {}
    for p in rows:
        if p['id'] in incoming:
            old[p['id']] = max(p['v'], old.get(p['id'], 0))
    summaries = json.loads(SUMMARIES.read_bytes())
    bindings = json.loads(BINDINGS.read_bytes()) if BINDINGS.exists() else {}
    for item in items:
        pid = item['id']
        if pid not in summaries or pid not in old or item['v'] <= old[pid]:
            continue
        # Same canonical JSON and fingerprint as digest(JSON.stringify(pair)) in build.cjs.
        key = sha256(encode(summaries[pid]).removesuffix(b'\n')).hexdigest()[:16]
        if bindings.get(pid, {}).get('digest') != key:
            bindings[pid] = dict(v=old[pid], digest=key)
    atomic_write(BINDINGS, encode(bindings))


def main():
    verify_snapshot()
    try:
        with urlopen(Request(URL, headers={'User-Agent': 'Computer-Vision-Radar/1.0 (github.com/gisbi-kim/arxiv-cv-radar)'}), timeout=60) as r:
            feed, items = parse(r.read())
    except (OSError, ValueError, ET.ParseError, AssertionError) as error:
        print('::warning::RSS unavailable. Using arXiv listings:', type(error).__name__)
        feed, items = json.loads(Path('data/checked.json').read_bytes())['feed'], []
    rows = list(iter_papers())
    from reconcile import recover
    for p in recover('cs.CV', rows + items, bool(items)):
        for field in ('t','b'):
            p[field] = clean(p[field])
        validate(p)
        items.append(p)
    keep_summary_versions(rows, items)
    added = merge(rows, items)
    store(rows, dict(checked=datetime.now(KST).isoformat(timespec='minutes'), feed=feed))
    verify_snapshot()
    print('Feed', feed, 'added', added, 'notices', len(rows))


if __name__ == '__main__':
    main()
