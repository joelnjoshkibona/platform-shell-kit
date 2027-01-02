#!/usr/bin/env python3
"""python3 tools/send-prototype/pack_test.py: what is packed comes back whole, and what the generator refuses is never made."""
import json, os, sys, tempfile, unittest, zipfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pack as P

JOBS = [{'name': 'Jobs', 'address': 'prototype/index.html#/jobs'}]


class Pack(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root, self.out = os.path.join(self.tmp.name, 'product'), os.path.join(self.tmp.name, 'a.zip')
        self.files = {'kit.json': '{"kit_version": "2.58.0"}', 'prototype/index.html': '<p>Jobs</p>',
                      'prototype/src/assemble.py': 'rep()', 'docs/product/WORKFLOW.md': 'who does what'}
        for name, text in {**self.files, 'prototype/.env': 'SECRET=1', 'prototype/run.sh': 'ls', 'api/.env': 'SECRET=1',
                           'prototype/node_modules/x/index.js': '1'}.items():
            path = os.path.join(self.root, name)
            os.makedirs(os.path.dirname(path), exist_ok=True)
            open(path, 'w').write(text)

    def test_what_is_packed_comes_back_whole(self):
        _, left = P.pack(self.root, self.out, 'First', JOBS)
        self.assertEqual(sorted(left), ['prototype/.env', 'prototype/run.sh'])
        with zipfile.ZipFile(self.out) as z:
            self.assertEqual(sorted(z.namelist()), ['design.json', 'docs/product/WORKFLOW.md', 'prototype/index.html', 'prototype/src/assemble.py.txt'])
            self.assertEqual(json.loads(z.read('design.json')), {'kit': '2.58.0', 'note': 'First', 'screens': JOBS})
        back = os.path.join(self.tmp.name, 'back')
        P.unpack(self.out, back)
        for name in ('prototype/index.html', 'prototype/src/assemble.py', 'docs/product/WORKFLOW.md'):
            self.assertEqual(open(os.path.join(back, name)).read(), self.files[name])
        with self.assertRaises(SystemExit):
            P.unpack(self.out, back)  # never over work that is there

    def test_what_would_be_refused_is_not_made(self):
        note = 'x' * P.MOST_NOTE
        P.pack(self.root, self.out, note, JOBS)  # exactly the limit
        os.remove(self.out)
        for why, args in {'no screen': ('', []), 'a page that is not there': ('', [{'name': 'Phone', 'address': 'prototype-phone/index.html'}]),
                          'a screen with no name': ('', [{'name': '', 'address': 'prototype/index.html'}]), 'a note too long': (note + 'x', JOBS)}.items():
            with self.subTest(why), self.assertRaises(SystemExit):
                P.pack(self.root, self.out, *args)
            self.assertFalse(os.path.exists(self.out), why)

    def test_a_zip_that_points_out_of_the_folder_writes_nothing_there(self):
        with zipfile.ZipFile(self.out, 'w') as z:
            z.writestr('../out.txt', 'x')
        with self.assertRaises(SystemExit):
            P.unpack(self.out, os.path.join(self.tmp.name, 'in'))
        self.assertFalse(os.path.exists(os.path.join(self.tmp.name, 'out.txt')))


if __name__ == '__main__':
    unittest.main()
