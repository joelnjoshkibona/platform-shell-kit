#!/usr/bin/env python3
"""
One zip of a product's prototype, to keep and review in the project generator; and back again.

    python3 pack.py <product folder> --out jobs.zip --note "What changed" \\
        --screen "Jobs=prototype/index.html#/jobs" --screen "A job=prototype/index.html#/jobs/1"
    python3 pack.py --unpack jobs.zip <empty folder>

Needs only Python. In the product's folder it takes prototype/, prototype-phone/, src/ and docs/, and writes design.json
(the kit's version, the note, the screens) at the top. The generator takes web pages, text, data and pictures only, so
a Python file goes in as .py.txt and gets its name back when unpacked; anything else is left out, and named. The screens'
pages are never changed.
"""
import argparse, json, os, re, sys, zipfile

FOLDERS = ('prototype', 'prototype-phone', 'src', 'docs')
PAGES = ('prototype/index.html', 'prototype-phone/index.html')
SKIP = {'node_modules', '__pycache__', 'screenshots'}
ENDINGS = set('html htm css js mjs map woff woff2 txt md json csv svg png jpg jpeg webp gif ico'.split())
MB = 1024 * 1024
MOST_ZIPPED, MOST_UNPACKED, MOST_FILES, MOST_NOTE = 20 * MB, 100 * MB, 5000, 500


def stop(why):
    sys.exit(f'Not packed: {why}')


def files_of(root):
    """[(name in the zip, path)], and what is left out."""
    take, left = [], []
    for folder in FOLDERS:
        for at, dirs, names in os.walk(os.path.join(root, folder)):
            dirs[:] = sorted(d for d in dirs if d not in SKIP and not d.startswith('.'))
            for name in sorted(names):
                path = os.path.join(at, name)
                inside = os.path.relpath(path, root).replace(os.sep, '/')
                if name.endswith('.py'):
                    inside += '.txt'
                if name.startswith('.') or os.path.islink(path) or inside.rsplit('.', 1)[-1].lower() not in ENDINGS:
                    left.append(inside)
                else:
                    take.append((inside, path))
    return take, left


def kit_of(root):
    for at in ('kit.json', 'prototype/src/kit.json', 'prototype/kit.json'):
        path = os.path.join(root, at)
        if os.path.isfile(path):
            version = json.load(open(path, encoding='utf-8')).get('kit_version')
            if version:
                return version
    return None


def pack(root, out, note, screens, kit=None):
    take, left = files_of(root)
    names = {name for name, _ in take}
    kit = kit or kit_of(root)
    if not names & set(PAGES):
        stop(f'{root} has neither {PAGES[0]} nor {PAGES[1]}')
    if not kit:
        stop("no kit.json names the kit's version; give it with --kit")
    if not screens:
        stop('name at least one screen with --screen "Name=prototype/index.html#/address"')
    if len(note) > MOST_NOTE:
        stop(f'the note has {len(note)} characters, {MOST_NOTE} at most')
    for screen in screens:
        page = re.split(r'[#?]', screen['address'], maxsplit=1)[0]
        if not screen['name'] or page not in names:
            stop(f'the screen "{screen["name"]}" opens {page or "nothing"}, which is not in the zip')
    design = json.dumps({'kit': kit, 'note': note, 'screens': screens}, ensure_ascii=False, indent=2).encode()
    if len(take) + 1 > MOST_FILES:
        stop(f'{len(take) + 1} files, {MOST_FILES} at most')
    if sum(os.path.getsize(path) for _, path in take) + len(design) > MOST_UNPACKED:
        stop(f'more than {MOST_UNPACKED // MB} MB unpacked')
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr('design.json', design)
        for name, path in take:
            z.write(path, name)
    if os.path.getsize(out) > MOST_ZIPPED:
        os.remove(out)
        stop(f'the zip is over {MOST_ZIPPED // MB} MB')
    return len(take) + 1, left


def unpack(path, into):
    if os.path.isdir(into) and os.listdir(into):
        sys.exit(f'Not unpacked: {into} is not empty')
    top = os.path.realpath(into)
    with zipfile.ZipFile(path) as z:
        for entry in z.infolist():
            name = entry.filename[:-4] if entry.filename.endswith('.py.txt') else entry.filename
            to = os.path.realpath(os.path.join(top, name))
            if not to.startswith(top + os.sep):
                sys.exit(f'Not unpacked: {entry.filename} points out of the folder')
            if entry.is_dir():
                continue
            os.makedirs(os.path.dirname(to), exist_ok=True)
            with open(to, 'wb') as f:
                f.write(z.read(entry))
        return json.loads(z.read('design.json'))


def main():
    p = argparse.ArgumentParser(description='Packs a prototype to send to the project generator, or unpacks one.')
    p.add_argument('folder', help="the product's folder; with --unpack, an empty one to unpack into")
    p.add_argument('--out', default='prototype.zip')
    p.add_argument('--note', default='', help='what changed in this version')
    p.add_argument('--screen', action='append', default=[], metavar='NAME=ADDRESS')
    p.add_argument('--kit', help="the kit's version, when no kit.json says it")
    p.add_argument('--unpack', metavar='ZIP')
    a = p.parse_args()
    if a.unpack:
        design = unpack(a.unpack, a.folder)
        print(f'Unpacked into {a.folder}: kit {design["kit"]}, {len(design["screens"])} screens')
        return
    screens = [dict(zip(('name', 'address'), (part.strip() for part in s.partition('=')[::2]))) for s in a.screen]
    n, left = pack(a.folder, a.out, a.note.strip(), screens, a.kit)
    print(f'{a.out}: {n} files, {os.path.getsize(a.out) / MB:.1f} MB, {len(screens)} screens')
    if left:
        print('Left out: ' + ', '.join(left))


if __name__ == '__main__':
    main()
