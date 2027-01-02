/* ============================================================ Home */
const Section = { props: { title: String, link: String }, components: { Icon },
  template: `<div class="mb-2 mt-6 flex items-center justify-between px-1"><h2 class="text-base font-semibold">{{ title }}</h2><button v-if="link" type="button" class="press -mr-2 flex h-8 items-center gap-0.5 rounded-lg px-2 text-sm font-medium text-primary" @click="$emit('link')">{{ link }}<Icon name="ChevronRight" :size="16"/></button></div>` };

const Kpi = { props: { label: String, icon: String, tone: { type: String, default: 'primary' }, value: String, hint: String, trend: Number }, components: { Icon },
  template: `<div class="rise rounded-xl border bg-card p-4"><div class="flex items-start justify-between"><p class="text-xs text-muted-foreground">{{ label }}</p>
    <span :class="['grid h-8 w-8 shrink-0 place-items-center rounded-full', { primary: 'bg-primary/10 text-primary', warning: 'bg-warning/15 text-warning', success: 'bg-success/15 text-success' }[tone]]"><Icon :name="icon" :size="16"/></span></div>
    <p class="mt-2 text-2xl font-bold leading-tight tracking-tight tnum">{{ value }}</p><p class="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground"><span v-if="trend" :class="['flex items-center gap-0.5 font-semibold tnum', trend > 0 ? 'text-success' : 'text-destructive']"><Icon :name="trend > 0 ? 'TrendingUp' : 'TrendingDown'" :size="13"/>{{ Math.abs(trend) }}%</span><span class="break-words">{{ hint }}</span></p></div>` };

const Home = { components: { Header, Icon, Section, Kpi, Av, Tile, Pill, AgeChip, LevelBadge, Balance, SyncLine },
  setup() {
    const owner = computed(() => S.role === 'owner');
    const hour = 'Good afternoon';
    const owing = computed(() => CUSTOMERS.filter(c => c.owes > 0).sort((a, b) => b.owes - a.owes).slice(0, 3));
    const low = computed(() => PRODUCTS.filter(p => level(p) !== 'ok'));
    const waitingRows = computed(() => WAITING.filter(w => !S.waitingDone.includes(w.id)).slice(0, 3));
    const actions = computed(() => owner.value
      ? [['Sell', 'Open the till', 'ShoppingCart', () => go('till')], ['Receive stock', 'A new batch came in', 'PackagePlus', () => go('receive')], ['Take payment', 'Pays the oldest first', 'Wallet', () => tab('customers')], ['Close the day', 'Count stock and cash', 'ClipboardCheck', () => tab('count')]]
      : [['Sell', 'Open the till', 'ShoppingCart', () => go('till')], ['Take payment', 'Pays the oldest first', 'Wallet', () => tab('customers')], ['Add expense', 'Waits for Amina', 'Coins', () => tab('expenses')], ['Count stock', 'End of the day', 'ClipboardCheck', () => tab('count')]]);
    return { S, BACKEND, unread, ME, owner, hour, waitingRows, owing, low, actions, waitingN, WAITING, SALES, cust, saleTotal, saleLine, money, go, tab, tint };
  },
  template: `<div class="flex min-h-0 flex-1 flex-col"><Header title="Home"><template v-if="S.alertsAt === 'home' && BACKEND.caps().notifications" #right><button type="button" class="press relative grid h-9 w-9 place-items-center rounded-full" :aria-label="unread ? 'Alerts, ' + unread + ' unread' : 'Alerts'" data-testid="home-bell" @click="go('alerts')"><Icon name="Bell" :size="21"/><span v-if="unread" class="absolute right-0 top-0 grid h-4 min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] font-bold text-white" aria-hidden="true">{{ unread > 9 ? '9+' : unread }}</span></button></template></Header>
    <div class="scroll min-h-0 flex-1 overflow-y-auto"><div class="top px-4 pb-14 pt-4" data-testid="home-top">
        <p class="text-xs text-white/75">Office Shop · Tue 13 Oct 2026</p>
        <h2 class="mt-0.5 text-xl font-bold leading-tight tracking-tight">{{ hour }}, {{ ME.name }}</h2><p class="mt-0.5 text-sm text-white/75">{{ ME.role }}</p></div>
      <div class="relative -mt-10 px-3 pb-6">
      <div class="grid grid-cols-2 gap-3">
        <Kpi label="Sales today" icon="ShoppingCart" value="TZS 8,500" :trend="12" hint="9 sales"/>
        <Kpi label="Owed to you" icon="HandCoins" tone="warning" value="TZS 75,000" hint="by 27 customers"/>
        <Kpi v-if="owner" label="Stock value" icon="Package" value="TZS 80,480" hint="what you paid for it"/>
        <Kpi v-if="owner" label="Low or out" icon="TriangleAlert" tone="warning" value="1" hint="Trident"/></div>
      <SyncLine/>

      <div class="mt-3 grid grid-cols-4 gap-2"><button v-for="a in actions" :key="a[0]" type="button" class="press rise flex min-h-[88px] flex-col items-center gap-2 rounded-xl border bg-card px-1 py-3 text-center" @click="a[3]()">
        <span class="glow grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground"><Icon :name="a[2]" :size="19"/></span><span class="text-xs font-semibold leading-tight">{{ a[0] }}</span></button></div>

      <template v-if="owner && waitingN"><Section title="Waiting for you" :link="'All ' + waitingN" @link="go('waiting')"/>
      <div class="overflow-hidden rounded-xl border bg-card"><button v-for="(w, i) in waitingRows" :key="w.id" type="button" :class="['press flex w-full items-center gap-3 px-4 py-3 text-left', i ? 'border-t' : '']" @click="go('waiting')">
        <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-warning/15 text-warning"><Icon :name="w.icon" :size="18"/></span><span class="min-w-0 flex-1"><span class="block text-sm font-medium leading-snug">{{ w.title }}</span><span class="block break-words text-xs text-muted-foreground">{{ w.sub }}</span></span><Icon name="ChevronRight" :size="18" class="shrink-0 text-muted-foreground"/></button></div></template>
      <button v-else-if="S.role === 'cashier'" type="button" class="press rise mt-4 flex w-full items-center gap-3 rounded-xl border bg-card p-4 text-left" data-testid="home-my-requests" @click="S.waitTab = 'mine'; go('waiting')"><span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-muted"><Icon name="Hourglass" :size="20" class="text-muted-foreground"/></span>
        <span class="min-w-0 flex-1"><span class="block text-sm font-semibold">2 requests wait for Amina</span><span class="block break-words text-xs text-muted-foreground">Undo S-1290 · Expense EXP-0035</span></span><Icon name="ChevronRight" :size="18" class="shrink-0 text-muted-foreground"/></button>

      <Section title="Who owes the most" link="All customers" @link="tab('customers')"/>
      <div class="overflow-hidden rounded-xl border bg-card"><button v-for="(c, i) in owing" :key="c.id" type="button" :class="['press flex w-full py-2.5 items-center gap-3 px-4 text-left', i ? 'border-t' : '']" @click="go('customer', c.id)">
        <Av :c="c" :size="36"/><span class="min-w-0 flex-1"><span class="block break-words text-sm font-medium">{{ c.name }}</span><AgeChip :days="c.days"/></span><Balance :b="c.owes"/></button></div>

      <Section title="Needs restocking" link="Products" @link="tab('products')"/>
      <div v-for="p in low" :key="p.id" class="flex items-center gap-3 rounded-xl border bg-card p-4"><Tile :p="p" :size="36"/>
        <span class="min-w-0 flex-1"><span class="flex items-center gap-2"><span class="break-words text-sm font-medium">{{ p.name }}</span><LevelBadge :p="p"/></span><span class="block break-words text-xs text-muted-foreground">{{ p.stock }} {{ p.units }} left · warn at {{ p.reorder }}</span></span>
        <button type="button" class="press h-9 shrink-0 rounded-md border px-3.5 text-sm font-semibold" @click="go('receive')">Receive</button></div>

      <Section title="Latest sales" link="All sales" @link="tab('sales')"/>
      <div class="overflow-hidden rounded-xl border bg-card"><button v-for="(s, i) in SALES.slice(0, 4)" :key="s.id" type="button" :class="['press flex w-full py-2 items-center gap-3 px-4 text-left', i ? 'border-t' : '']" @click="go('sale', s.id)">
        <span class="min-w-0 flex-1"><span class="block break-words text-sm font-medium">{{ cust(s.c).name }}</span><span class="block break-words text-xs text-muted-foreground">{{ s.id }} · {{ s.time }} · {{ saleLine(s.lines[0]) }}</span></span>
        <span class="text-sm font-semibold tnum">{{ money(saleTotal(s)) }}</span></button></div>
    </div></div></div>` };
/* Waiting for you (what waits for you, delegations asked of you, and your own requests) is in 75_users.js (P166) */
