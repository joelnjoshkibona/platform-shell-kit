/* ============================================================ phone controls for the steps that matter (P120, P154)
   SwipeRow: a row swiped sideways to one thing per side. A side is an action (it runs when let go: archive, mark read)
   or a decision (`decides`: approve, decline, pay): letting go only opens the decision's sheet, it never writes.
   Every side is also in the row's long-press menu or on the record's page: nothing depends on a gesture.
   HoldBtn: press and hold, for a step that moves money or cannot be put back.
   AmountPad, AmountField: money typed on big keys, the figure grouped as it is typed. */

const SWIPE_ARM = 96;
const SWIPE_TONE = { primary: 'bg-primary/15 text-primary', success: 'bg-success text-white', destructive: 'bg-destructive text-white' };
const SwipeRow = { props: { left: Object, right: Object }, emits: ['swipe', 'decide', 'open', 'menu'], components: { Icon },
  setup(p, { emit }) {
    const dx = ref(0); let x0 = null, t = null, long = false, moved = false, armed = false;
    const side = computed(() => dx.value > 0 ? p.left : dx.value < 0 ? p.right : null);
    const down = (e) => { x0 = e.clientX; long = false; moved = false; armed = false; t = setTimeout(() => { long = true; emit('menu'); }, 480); };
    const move = (e) => { if (x0 == null) return; const d = e.clientX - x0; if (Math.abs(d) > 8 && !moved) { clearTimeout(t); moved = true; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {} }   /* the row keeps the finger until it is let go */
      if ((d > 0 && !p.left) || (d < 0 && !p.right)) { dx.value = 0; return; } dx.value = d;
      const now = Math.abs(d) > SWIPE_ARM; if (now && !armed && navigator.vibrate) navigator.vibrate(10); armed = now; };
    const up = () => { clearTimeout(t); if (x0 == null) return; const d = dx.value, s = d > 0 ? 'left' : 'right', a = p[s]; x0 = null;
      if (Math.abs(d) > SWIPE_ARM && a) {
        if (a.decides) { dx.value = 0; emit('decide', s); }                                   /* springs back; the sheet decides */
        else { dx.value = d > 0 ? 400 : -400; setTimeout(() => { emit('swipe', s); dx.value = 0; }, 180); } }
      else { dx.value = 0; if (!long && !moved) emit('open'); } };
    const click = (e) => { if (moved || long) { e.stopPropagation(); e.preventDefault(); } };  /* a drag is not a tap */
    return { dx, side, down, move, up, click, SWIPE_ARM, SWIPE_TONE };
  },
  template: `<div class="relative select-none overflow-hidden" style="touch-action: pan-y">
    <div v-if="side" :class="['absolute inset-0 flex items-center px-6 text-sm font-semibold', dx > 0 ? 'justify-start' : 'justify-end', SWIPE_TONE[side.tone || 'primary']]"><span class="flex items-center gap-2 transition-transform" :class="Math.abs(dx) > SWIPE_ARM ? 'scale-110' : ''"><Icon :name="side.icon" :size="18"/>{{ side.label }}</span></div>
    <div class="relative bg-background" :style="{ transform: dx ? 'translateX(' + dx + 'px)' : '', transition: Math.abs(dx) === 400 || !dx ? 'transform 200ms cubic-bezier(.2,.8,.2,1)' : '' }" @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @pointerleave="up" @click.capture="click"><slot/></div></div>` };

/* Press and hold: the bar fills in 0.9 s, then it is done (a short vibration). Letting go early does nothing and says so.
   Enter or Space confirms at once: the hold guards a thumb, not a keyboard. A screen reader's activation is a click with
   no press before it, so it confirms at once too (to be tried with TalkBack on a device). */
const HoldBtn = { props: { label: String, icon: { type: String, default: 'Fingerprint' }, v: { type: String, default: 'primary' }, disabled: Boolean }, emits: ['done'], components: { Icon },
  setup(p, { emit }) {
    const on = ref(false); let t = null, pressed = false;
    const finish = () => { on.value = false; t = null; if (navigator.vibrate) navigator.vibrate(20); emit('done'); };
    const start = () => { if (p.disabled) return; pressed = true; on.value = true; t = setTimeout(finish, 900); };
    const stop = () => { if (!t) return; clearTimeout(t); t = null; on.value = false; toast('Keep holding to confirm'); };
    const click = () => { if (pressed) { pressed = false; return; } if (!p.disabled) emit('done'); };
    return { on, start, stop, click };
  },
  template: `<button type="button" :disabled="disabled" :aria-label="label + ', press and hold'" :class="['relative inline-flex h-9 w-full select-none items-center justify-center gap-2 overflow-hidden rounded-md px-4 text-sm font-medium shadow-sm disabled:opacity-50', v === 'destructive' ? 'bg-destructive text-white' : 'bg-primary text-primary-foreground']" style="touch-action: none; -webkit-touch-callout: none" @pointerdown.prevent="start" @pointerup="stop" @pointerleave="stop" @pointercancel="stop" @click="click" @contextmenu.prevent>
    <span class="absolute inset-y-0 left-0 bg-black/25" :style="{ width: on ? '100%' : '0%', transition: on ? 'width .9s linear' : 'width .15s' }"></span><Icon :name="icon" :size="16" class="relative"/><span class="relative">{{ label }}</span></button>` };

/* The amount pad: 1 to 9, 000, 0 and delete; whole amounts in the product's currency, grouped as typed. It takes the
   place of the system keyboard for money; a keyboard's digits and Backspace work too. Above `max` it says so. */
const AmountPad = { props: { modelValue: Number, max: Number }, emits: ['update:modelValue'], components: { Icon },
  setup(p, { emit }) {
    const tap = (k) => { const s = String(p.modelValue || ''); const n = (k === 'del' ? s.slice(0, -1) : s + k).replace(/^0+/, '').slice(0, 12); emit('update:modelValue', Number(n || 0)); };
    const key = (e) => { if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; if (/^[0-9]$/.test(e.key)) tap(e.key); else if (e.key === 'Backspace') tap('del'); };
    onMounted(() => addEventListener('keydown', key)); onBeforeUnmount(() => removeEventListener('keydown', key));
    const over = computed(() => p.max != null && (p.modelValue || 0) > p.max);
    return { tap, over, money, keys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0', 'del'] };
  },
  template: `<div><p class="py-2 text-center text-[32px] font-bold tracking-tight tnum" aria-live="polite"><span class="mr-1 text-base font-semibold text-muted-foreground">TZS</span>{{ (modelValue || 0).toLocaleString('en-US') }}</p>
    <p v-if="over" class="-mt-1 mb-2 text-center text-xs font-medium text-destructive">At most {{ money(max) }}</p>
    <div class="grid grid-cols-3 gap-2"><button v-for="k in keys" :key="k" type="button" class="press grid h-12 place-items-center rounded-lg bg-muted text-xl font-semibold tnum" :aria-label="k === 'del' ? 'Delete' : k" @click="tap(k)"><Icon v-if="k === 'del'" name="Delete" :size="22"/><template v-else>{{ k }}</template></button></div></div>` };

/* A form's money field: the grouped amount, and a tap opens the pad in a sheet over the whole phone (also from a sheet). */
const AmountField = { props: { label: String, modelValue: Number, max: Number, disabled: Boolean }, emits: ['update:modelValue'], components: { Icon, Sheet, Btn, AmountPad },
  setup(p) { const open = ref(false), v = ref(0); watch(open, (o) => { if (o) v.value = p.modelValue || 0; }); return { open, v, money }; },
  template: `<div><p class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{{ label }}</p>
    <button type="button" :disabled="disabled" :aria-label="label + ': ' + money(modelValue || 0)" class="press mt-1.5 flex h-9 w-full items-center gap-2 rounded-md border border-input bg-background px-3 text-left shadow-sm disabled:bg-muted disabled:opacity-70" @click="open = true">
      <span :class="['min-w-0 flex-1 text-sm tnum', modelValue ? 'font-semibold' : 'text-muted-foreground']">{{ money(modelValue || 0) }}</span><Icon :name="disabled ? 'Lock' : 'Calculator'" :size="16" class="text-muted-foreground"/></button>
    <Teleport to=".app"><Sheet :open="open" :title="label" @close="open = false"><div class="px-4 pb-4"><AmountPad v-model="v" :max="max"/></div>
      <template #footer><Btn full :disabled="max != null && v > max" @click="$emit('update:modelValue', v); open = false">Use this amount</Btn></template></Sheet></Teleport></div>` };
