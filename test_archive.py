import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

import archive
import sync
from sync import merge, parse

NOTICE = dict(id='2312.01234', d='2024-12-30', t='Visual search', v=1, k='new', b='A short example.')


def rss(items='', category='cs.CV'):
    return f"""<rss><channel><title>{category} updates on arXiv.org</title>
       <pubDate>Sun, 29 Dec 2024 22:00:00 -0500</pubDate>{items}</channel></rss>"""


def entry(kind='new', v='v1'):
    return f"""<item><title>Visual search</title>
       <description>arXiv:2312.01234{v} Announce Type: {kind}
       Abstract: A short example.</description></item>"""


class ArchiveTests(unittest.TestCase):
    def test_summary_stays_with_its_version_across_daily_revisions(self):
        with TemporaryDirectory() as tmp:
            source = Path(tmp) / 'summaries.json'
            bindings = Path(tmp) / 'bindings.json'
            pid = NOTICE['id']
            rows = [NOTICE]
            source.write_bytes(archive.encode({pid: ['요약', 'First summary']}))
            with patch.object(sync, 'SUMMARIES', source), patch.object(sync, 'BINDINGS', bindings):
                sync.keep_summary_versions(rows, [NOTICE])
                self.assertFalse(bindings.exists())
                for v in (2, 3):
                    next_version = [dict(NOTICE, v=v, k='replace')]
                    sync.keep_summary_versions(rows, next_version)
                    rows.extend(next_version)
                    self.assertEqual(json.loads(bindings.read_bytes())[pid]['v'], 1)
                original = bindings.read_bytes()
                sync.keep_summary_versions(rows, next_version)
                self.assertEqual(bindings.read_bytes(), original)
                source.write_bytes(archive.encode({pid: ['새 요약', 'Revised summary']}))
                sync.keep_summary_versions(rows, [dict(NOTICE, v=4, k='replace')])
                self.assertEqual(json.loads(bindings.read_bytes())[pid]['v'], 3)

    def test_empty_day_preserves_history(self):
        day, items = parse(rss())
        self.assertEqual(day, '2024-12-30')
        rows = [NOTICE.copy()]
        self.assertEqual(merge(rows, items), 0)
        self.assertEqual(rows, [NOTICE])

    def test_types_and_repeated_notices(self):
        day, items = parse(rss(''.join(entry(k, 'v2' if k.startswith('replace') else 'v1') for k in archive.KINDS)))
        self.assertEqual(items[0], NOTICE)
        self.assertEqual(day, NOTICE['d'])
        rows = [NOTICE, dict(NOTICE, d='2024-12-31')]
        self.assertEqual(merge(rows, items), 3)
        self.assertEqual(merge(rows, items), 0)
        self.assertEqual(len(rows), 5)

    def test_wrong_feed_or_missing_version(self):
        with self.assertRaises(ValueError):
            parse(rss(entry(), 'cs.LG'))
        with self.assertRaises(ValueError):
            parse(rss(entry('replace', '')))
        with self.assertRaises(ValueError):
            parse(rss(entry('unknown')))

    def test_redaction_and_allowlist(self):
        val = archive.clean('  with first.last@example.org   and {a,b}@example.org  ')
        self.assertEqual(val, 'with [contact omitted] and [contact omitted]')
        for x in (dict(NOTICE, extra=1), dict(NOTICE, id='x'), dict(NOTICE, b='a@example.org'),
                  dict(NOTICE, d='2024-02-30'), dict(NOTICE, b=''), dict(NOTICE, v=True)):
            with self.assertRaises(ValueError):
                archive.validate(x)

    def test_month_boundary_and_append(self):
        with TemporaryDirectory() as tmp:
            folder = Path(tmp) / 'papers'
            with patch.object(archive, 'PAPERS', folder), patch.object(archive, 'META', Path(tmp) / 'meta.json'):
                archive.store([NOTICE, dict(NOTICE, d='2025-01-01', v=2)], {'feed':'2025-01-01'})
                self.assertEqual([p['v'] for p in archive.iter_papers()], [2, 1])
                with self.assertRaises(ValueError):
                    archive.store([NOTICE], {})
                self.assertEqual(len(list(folder.iterdir())), 2)


if __name__ == '__main__':
    unittest.main()
