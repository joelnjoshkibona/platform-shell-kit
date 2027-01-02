# Prototype first

## From idea to code

A new product or module, and any change that adds tables or changes a workflow, goes in this order (P186):

| | Step | In short |
| --- | --- | --- |
| 1 | Workflow | Who does what, in what order, and what happens when it is canceled, refused, corrected or refunded. One page |
| 2 | Rough data | The things kept and how they connect, in plain words. One page |
| 3 | Prototype | Drawn from 1 and 2; what it shows to be missing goes back into them |
| 4 | Detailed design | Every table, field, rule, status and permission, per module |
| 5 | Review | The owner approves 1 to 4, answering yes or no to what was assumed |
| 6 | Plan, then code | The implementation plan's build phases |

Steps 1 and 2 are `docs/product/WORKFLOW.md`, step 5 is `docs/product/REVIEW.md`; both start from the kit's `templates/`. A fix, a change of text or style, or a throwaway trial needs none of this.

> **Watch out**: An approved prototype approves the **screens** only. What happens to the money when a delivery is canceled, and who may delete it, is not on any screen: that is what the review is for.

## Why a prototype

Before any server or app code, a product is drawn as a **clickable prototype**: a single `index.html` that looks and behaves like the finished product, with fake data. The team clicks through it, argue about it and agree on it. Changing a prototype costs minutes; changing built code costs days.

## Making one

1. Copy the kit's `prototype/` into the product's `docs/design/prototype/`.
2. Edit `src/product.js`: the product's name, icon, domain and accent color, and optionally its own curtain loader (`loader`, P114).
3. Replace `src/parts_product.js`, the **product registry** (P110), with the product's: its permissions, what each role gets of them, and its detail pages that live inside the shell. The shell is built from it, so the kit's own files stay as they are and the next kit update applies cleanly.
4. Add the product's modules as new files, `src/parts_<module>.js` (a task tracker: `parts_tasks.js`), listed in `assemble.py` where the example's `parts_example.js` is. Register their menu items, routes and links at the kit's extension points (the table in the kit `README.md`), and register each record type with `defineModule` so links and Back work.
5. Remove the example product's modules (forms, templates, builder, results).
6. Run `python3 src/assemble.py`. It joins the parts into `index.html`.
7. Open `index.html` in a browser. The **Screens** button at the bottom left jumps to every screen.

```bash
cd docs/design/prototype
python3 src/assemble.py      # → index.html and the component docs
```

The registry, in the prototype:

```js
const PRODUCT_REGISTRY = {
  permissions: [{ name: 'Tasks.list', label: 'See tasks', module: 'Tasks' }, { name: 'Tasks.create', label: 'Create tasks', module: 'Tasks' }],
  roles: { editor: { desc: 'Plans and does the work.', perms: ['Tasks.list', 'Tasks.create'] }, viewer: { perms: ['Tasks.list'] } },
  detailRoutes: [{ route: 'task', title: (G) => taskById(G.taskId).title, parent: 'tasks' }],
};
```

## Checking it

Every screen is checked at 1280px wide in light mode and 390px wide in dark mode, at least: no errors in the browser console, no sideways scrolling, nothing cut off. The kit's `tools/prototype-shots/` takes the screenshots that later prove the real app matches.

> **Watch out**: Write a D decision for every product choice you make while drawing (what a field means, who can see what, what happens on delete). The prototype shows the result; the decision keeps the reason.

## Keeping its versions in one place

A prototype is talked about many times before it is approved. When the product is a project in the project generator, each version is kept there: reviewers open it, comment on a screen and approve it. `python3 tools/send-prototype/pack.py` makes the one zip it takes, with the screens as they are, their sources and the documents; the platform prototype skill does this and answers the comments. Without the generator, hand over `index.html`.

## The phone app's prototype

A product with a phone app draws it separately in `docs/design/prototype-phone/` (from the kit's `prototype-phone/`: take its shell, not its example shop). It is drawn for a phone only, 360 to 430 pixels wide, with its own shell (bottom bar, sheets) and its own screens. It shares the data and the decisions with the web prototype, not its components.
