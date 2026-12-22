/* P165: Help and guides on the phone. Only the articles with an "On the phone" section, built into the app, so Help opens with
   no signal and no server; Everything you can do first, built from the articles themselves. In the app the articles are
   docs/help's, their phone pictures taken from the phone app by tools/help/build.js; these few stand for them. */
const PHONE_HELP = [
  { id: 'everything-you-can-do', module: 'Start here', title: 'Everything you can do', who: 'Everyone: each guide says who can do its task',
    summary: 'This is every guide for the phone app, grouped by what it is about. Each line says in a sentence what the guide is for: open it for the steps.', everything: true },
  { id: 'make-a-sale', module: 'Sell', title: 'Make a sale at the till', who: 'Cashiers, and owners', related: ['take-a-payment-later'],
    summary: 'The till adds products to a sale, takes the payment and prints the receipt, even with no signal.',
    steps: ['Tap the green **+** at the bottom, then **Sale** ①.', 'Tap a product, or scan it ②. Tap it again to sell two.', 'Tap **Charge** ③ and choose how the customer pays.'],
    shot: { screen: 'The till', marks: ['New sale', 'A product', 'Charge'] } },
  { id: 'take-a-payment-later', module: 'Sell', title: 'Let a customer pay later', who: 'Cashiers, and owners', related: ['make-a-sale'],
    summary: 'A sale can be paid later: it stays on the customer, and you take the payment when they come back.',
    steps: ['At **Charge**, choose **Later** ①.', 'When they pay, open the customer and tap **Take payment** ②.'],
    shot: { screen: 'Charge', marks: ['Later', 'Take payment'] } },
  { id: 'lock-the-app', module: 'Your account', title: 'Lock the app when you put the phone down', who: 'Everyone', related: [],
    summary: 'The app can lock itself after a while, so nobody else uses it on your phone.',
    steps: ['Open **Profile** from the menu.', 'Switch on **Lock the app** ①, and choose a PIN.'],
    shot: { screen: 'Profile', marks: ['Lock the app'] } },
];
const helpById = (id) => PHONE_HELP.find(a => a.id === id);
const helpText = (a) => (a.title + ' ' + a.summary + ' ' + (a.steps || []).join(' ')).toLowerCase();
/* **bold** and ①②③ in a step, as the app's renderer draws them */
const helpHtml = (t) => t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/[①②③]/g, c => '<span class="mk">' + ('①②③'.indexOf(c) + 1) + '</span>');
const HelpPage = { components: { Header, Icon },
  setup() {
    const q = ref('');
    const shown = computed(() => { const w = q.value.toLowerCase().split(/\s+/).filter(Boolean); return PHONE_HELP.filter(a => w.every(x => helpText(a).includes(x))); });
    const groups = computed(() => [...new Set(shown.value.map(a => a.module))].map(m => ({ m, items: shown.value.filter(a => a.module === m) })));
    const open = (a) => { S.helpId = a.id; go('helparticle'); };
    return { q, groups, open };
  },
  template: `<div class="flex min-h-0 flex-1 flex-col"><Header title="Help and guides" pushed hide-search/>
    <div class="scroll min-h-0 flex-1 overflow-y-auto"><div class="space-y-3 p-3 pb-8" data-testid="help">
      <label class="flex h-11 items-center gap-2.5 rounded-xl border bg-card px-3.5"><Icon name="Search" :size="18" class="text-muted-foreground"/><input v-model="q" type="search" class="min-w-0 flex-1 bg-transparent text-[15px] outline-none" placeholder="Search the guides" aria-label="Search the guides"/></label>
      <div v-for="g in groups" :key="g.m"><p class="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{{ g.m }}</p>
        <div class="divide-y overflow-hidden rounded-xl border bg-card"><button v-for="a in g.items" :key="a.id" type="button" class="press flex min-h-[56px] w-full items-center gap-3 px-4 py-2.5 text-left" :data-help="a.id" @click="open(a)">
          <span class="min-w-0 flex-1"><span class="block text-sm font-medium">{{ a.title }}</span><span class="line-clamp-2 block text-xs text-muted-foreground">{{ a.summary }}</span></span><Icon name="ChevronRight" :size="18" class="shrink-0 text-muted-foreground/60"/></button></div></div>
      <p v-if="!groups.length" class="px-2 py-8 text-center text-sm text-muted-foreground">No guide matches. Try fewer words.</p>
      <p class="px-2 text-xs text-muted-foreground">These guides are in the app: they open with no signal.</p></div></div></div>` };
const HelpArticle = { components: { Header, Icon },
  setup() {
    const a = computed(() => helpById(S.helpId) || PHONE_HELP[0]);
    const others = computed(() => PHONE_HELP.filter(o => !o.everything));
    const groups = computed(() => [...new Set(others.value.map(o => o.module))].map(m => ({ m, items: others.value.filter(o => o.module === m) })));
    const see = computed(() => (a.value.related || []).map(helpById).filter(Boolean));
    const open = (o) => { S.helpId = o.id; };
    return { a, groups, see, open, helpHtml };
  },
  template: `<div class="flex min-h-0 flex-1 flex-col"><Header :title="a.title" pushed hide-search/>
    <div class="scroll min-h-0 flex-1 overflow-y-auto"><article class="space-y-4 p-4 pb-10 text-[15px] leading-relaxed" data-testid="help-article">
      <div><p class="text-xs font-semibold text-primary">{{ a.module }}</p><h1 class="text-xl font-bold leading-tight">{{ a.title }}</h1><p class="mt-1 text-xs text-muted-foreground">Who can do this: {{ a.who }}</p></div>
      <p>{{ a.summary }}</p>
      <template v-if="a.everything"><div v-for="g in groups" :key="g.m"><h2 class="mb-1.5 text-sm font-semibold">{{ g.m }}</h2>
        <ul class="space-y-2"><li v-for="o in g.items" :key="o.id" class="text-sm"><button type="button" class="press font-medium text-primary" @click="open(o)">{{ o.title }}</button>: {{ o.summary.split('. ')[0].replace(/\\.$/, '') }}.</li></ul></div></template>
      <template v-else>
        <figure class="overflow-hidden rounded-xl border bg-card"><div class="relative mx-auto my-3 h-44 w-28 rounded-[14px] border-4 border-foreground/80 bg-background" :aria-label="'Picture of ' + a.shot.screen + ', with markers 1 to ' + a.shot.marks.length">
          <div class="h-5 border-b bg-muted"></div><div class="space-y-1.5 p-2"><div v-for="n in 5" :key="n" class="h-2.5 rounded bg-muted"></div></div>
          <span v-for="(m, i) in a.shot.marks" :key="i" class="mk absolute" :style="{ left: (12 + i * 30) + '%', top: (30 + i * 22) + '%' }">{{ i + 1 }}</span></div>
          <ol class="grid gap-1.5 border-t px-4 py-2.5 text-sm"><li v-for="(m, i) in a.shot.marks" :key="i" class="flex items-center gap-2"><span class="mk">{{ i + 1 }}</span>{{ m }}</li></ol></figure>
        <ol class="list-decimal space-y-2 pl-5"><li v-for="(s, i) in a.steps" :key="i" v-html="helpHtml(s)"></li></ol></template>
      <p v-if="see.length" class="text-sm text-muted-foreground">See also: <template v-for="(o, i) in see" :key="o.id"><button type="button" class="press font-medium text-primary" @click="open(o)">{{ o.title }}</button><template v-if="i < see.length - 1"> · </template></template></p>
    </article></div></div>` };
