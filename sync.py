"""Append unseen official cs.CV feed items to the checked local archive."""
from datetime import datetime
from email.utils import parsedate_to_datetime
from html import unescape
from urllib.request import Request, urlopen
import re
import xml.etree.ElementTree as ET
from archive import KST, clean, iter_papers, store, validate, verify_snapshot

URL = 'https://rss.arxiv.org/rss/cs.CV'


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


def main():
    verify_snapshot()
    with urlopen(Request(URL, headers={'User-Agent': 'Computer-Vision-Radar/1.0 (github.com/gisbi-kim/arxiv-cv-radar)'}), timeout=60) as r:
        feed, items = parse(r.read())
    rows = list(iter_papers())
    if items and feed < rows[0]['d']:
        raise ValueError('Unexpected stale feed')
    added = merge(rows, items)
    store(rows, dict(checked=datetime.now(KST).isoformat(timespec='minutes'), feed=feed))
    verify_snapshot()
    print('Feed', feed, 'added', added, 'notices', len(rows))


if __name__ == '__main__':
    main()
