# The user guide (P98)

For the users of a product: one article per task, with pictures where numbered markers ①②③ point at what the text talks about.

```
docs/help/
├── articles/en/<id>.md     the articles (Markdown + front matter + ::: shot specs); another language = another folder
├── shots/                  the marked pictures, made by the tool (desktop light, phone dark): never edit by hand
│   └── index.json          what each picture was taken from: route, app, its modules (sources), fingerprint, commit (P171)
├── help.json               the articles as data, read by the app's Help and guides
└── index.html              one page with every article and a search, to share or print
```

```bash
node tools/help/build.js                       # the text outputs, after adding or changing an article
node tools/help/build.js --check               # CI: outputs up to date, every marker finds its element; lists the pictures to retake
node tools/help/build.js --stale               # only the pictures out of date, missing or unused (never fails)
node tools/help/build.js --shots --only-stale  # retake those, in a Help pictures pull request of their own (P171)
node tools/help/build.js --only <id>           # one article's pictures (several: --only <id>,<id>)
node tools/help/build.js --only <id>-2         # one picture of it, the second, in its sizes
node tools/help/build.js --module <name>       # the pictures of one module's screens (a product's: the kit's prototype has no modules)
tools/help/test/run.sh                         # the tool's own test
```

The words move with the screens; the pictures do not (P171). A feature's pull request changes an article's text and takes no picture; a picture not taken yet shows "The picture for this step is coming." until the pictures' pull request lands.

Each picture is retaken on its own; a full retake (`--shots` alone) is never required. In a product, a picture is out of date when its own module changed. A change to shared parts (components, the frame, the styles) lists no picture: `--stale` and `--check` say in one line that they changed, and you retake what matters by article, picture or module. The kit's prototype is one bundle, so any change to it lists all of the kit's pictures.

The format is at the top of `tools/help/build.js` and in `docs/platform/P98-the-user-guide.md`; the manifest and the fingerprint in `docs/platform/P171-help-pictures-have-their-own-track.md`. These are the kit's core articles; a product keeps them (adjusting routes and names) and adds its own.
