  /* ================================================================ PRODUCT REGISTRY (P110): what the product gives the shell.
     assemble.py loads this file first, inside the shell module, because the shell builds its permission catalog, its roles,
     its route check and its page titles from it as it starts. The kit's own modules (Users, Roles, Locations, Approvals,
     Reports, …) register themselves; this is only the product's. In the app: web/src/product/registry.ts (module manifests, P81).
       permissions   the product's Module.action catalog (P21), merged into the shell's PERMS (before the core ones)
       inviteRole    the main role Invite starts with (left out: Editor, or Viewer when Editor is hidden) (P183)
       roles         { <role id>: { perms, desc?, core?, hidden? } }: what each role gets of the product's permissions by default (merged into
                     ROLES before its core permissions); desc describes the role in the product's words. The Owner gets everything.
                     core = exactly the core permissions the role starts with, instead of the kit's defaults (left out, nothing changes).
                     hidden = true leaves Editor or Viewer out of every role picker; who holds it keeps it (P183).
       detailRoutes  [{ route, title(G), parent? }]: the product's pages that live inside the shell (breadcrumb, Back). title is
                     the page title; parent is the menu route it belongs to (highlighted in the sidebar, its permission applies).
       searchScopes  { <menu or detail route>: { mode, ph, label, noun, parent? } }: what the top search does on the product's pages
       searchGroups  [{ key, label, icon, perm, route, rows, match, title, sub, go }]: its records in Search everything, before the
                     core ones; a group shows only to a role with its perm
       recent        { perm, items() -> [{ id, label, accent | icon, open() }] }: the sidebar's Recent, the product's own records;
                     left out, or without the perm, the sidebar has no Recent
     This is the kit's worked example's. A product replaces it with its own. */
  const PRODUCT_REGISTRY = {
    permissions: [
      { name: 'Forms.list', label: 'See forms', module: 'Forms' }, { name: 'Forms.create', label: 'Create and edit forms', module: 'Forms' }, { name: 'Forms.publish', label: 'Publish and close forms', module: 'Forms' }, { name: 'Forms.delete', label: 'Archive and delete forms', module: 'Forms' },
      { name: 'Templates.list', label: 'See templates', module: 'Forms' },
      { name: 'Responses.list', label: 'See results', module: 'Results' }, { name: 'Responses.export', label: 'Export results', module: 'Results' }, { name: 'Responses.void', label: 'Void responses and reset respondents', module: 'Results' },
    ],
    roles: {
      admin: { perms: ['Forms.list', 'Forms.create', 'Forms.publish', 'Templates.list', 'Responses.list', 'Responses.export', 'Responses.void'] },
      editor: { desc: 'Builds forms and works with results.', perms: ['Forms.list', 'Forms.create', 'Forms.publish', 'Templates.list', 'Responses.list', 'Responses.export'] },
      viewer: { desc: 'Reads results and reports only.', perms: ['Forms.list', 'Responses.list'] },
      supervisor: { desc: 'Custom role for branch heads: results and their locations.', perms: ['Forms.list', 'Responses.list', 'Responses.export'] },
      zone_manager: { desc: 'Custom role: runs a zone, its branches and their forms.', perms: ['Forms.list', 'Forms.create', 'Forms.publish', 'Templates.list', 'Responses.list', 'Responses.export', 'Responses.void'] },
      auditor: { desc: 'Custom role: reads results and exports them for audits.', perms: ['Forms.list', 'Responses.list', 'Responses.export'] },
    },
    searchScopes: {
      forms: { mode: 'list', ph: 'Search forms', label: 'Forms', noun: 'forms' },
      templates: { mode: 'list', ph: 'Search templates', label: 'Templates', noun: 'templates' },
    },
    searchGroups: [
      { key: 'forms', label: 'Forms', icon: 'ClipboardList', perm: 'Forms.list', route: 'forms', rows: () => FORMS.filter(formVisible), match: (f, q) => f.title.toLowerCase().includes(q), title: f => f.title, sub: f => (STAT[f.status] || {}).label + ' · ' + f.responses + ' responses', go: f => openForm(f) },
      { key: 'responses', label: 'Responses', icon: 'Inbox', perm: 'Responses.list', route: 'responses', rows: () => respList(), match: (r, q) => (r.name + ' ' + r.email).toLowerCase().includes(q), title: r => r.name, sub: r => r.email + ' · Customer Service Assessment Q4', go: () => nav('responses') },
      { key: 'templates', label: 'Templates', icon: 'LayoutTemplate', perm: 'Templates.list', route: 'templates', rows: () => TEMPLATES, match: (t, q) => (t.name + ' ' + t.desc).toLowerCase().includes(q), title: t => t.name, sub: t => t.desc, go: t => { searchMem.templates = t.name; nav('templates'); } },
    ],
    recent: { perm: 'Forms.list', items: () => FORMS.slice(0, 3).map(f => ({ id: f.id, label: f.title, accent: f.accent, open: () => openForm(f) })) },
    detailRoutes: [],   /* The example's own pages (builder, results, respondent) are full-screen views outside the shell (assemble.py → App) */
  };
