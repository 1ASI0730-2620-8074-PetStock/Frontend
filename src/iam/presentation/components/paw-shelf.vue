<script setup>
// Paw made of crates (the PetStock logo). `level` (0..3) says how many empty slots are filled; the rest is CSS.
defineProps({ level: { type: Number, default: 0 }, busy: Boolean, shake: Number, cheer: Boolean })

const A = 66, H = 70 // half width and side height of one isometric crate
const make = (id, x, y, z, tone, slot = 0) => ({ id, tone, slot, depth: x + y + z, cx: (x - y) * A, cy: ((x + y) * A) / 2 - z * H })
// slot 0 is always on the shelf; slots 1 to 3 land as the form fills in.
const crates = [
  make('a', 0, 0, 0, 'brown'), make('b', 1, 0, 0, 'orange'), make('c', 0, 1, 0, 'tan'), make('d', 1, 1, 0, 'brown'),
  make('e', 0, 0, 1, 'tan'), make('f', 0, 1, 1, 'orange', 1), make('g', 1, 0, 1, 'brown', 2), make('h', 0, 0, 2, 'orange', 3),
].sort((p, q) => p.depth - q.depth)

const h = A / 2
const outline = `M0 ${-h}L${A} 0V${H}L0 ${h + H}L${-A} ${H}V0Z`
const faces = {
  top: `M0 ${-h}L${A} 0L0 ${h}L${-A} 0Z`,
  left: `M${-A} 0L0 ${h}V${h + H}L${-A} ${H}Z`,
  right: `M${A} 0L0 ${h}V${h + H}L${A} ${H}Z`,
  tape: 'M-39 -13L27 20V43L14 36.5V26.5L-52 -6.5Z',
  label: `M24 ${h + 28}l22 -11v16l-22 11Z`,
  edges: `M${-A} 0L0 ${h}L${A} 0M0 ${h}V${h + H}`,
}
</script>

<template>
  <svg :class="['paw', { busy, cheer }]" viewBox="-262 -372 524 650" aria-hidden="true" focusable="false">
    <g class="pad">
      <path d="M0 -150C96 -150 150 -76 192 4C240 92 256 190 188 238C128 280 62 238 0 238S-128 280 -188 238C-256 190 -240 92 -192 4C-150 -76 -96 -150 0 -150Z" />
      <ellipse cx="-196" cy="-148" rx="52" ry="72" transform="rotate(-24 -196 -148)" />
      <ellipse cx="-73" cy="-272" rx="57" ry="82" transform="rotate(-8 -73 -272)" />
      <ellipse class="dark" cx="73" cy="-272" rx="57" ry="82" transform="rotate(8 73 -272)" />
      <ellipse class="dark" cx="196" cy="-148" rx="52" ry="72" transform="rotate(24 196 -148)" />
    </g>
    <g :key="shake" :class="{ shake: shake }">
      <g v-for="(c, i) in crates" :key="c.id" :transform="`translate(${c.cx} ${c.cy})`" :class="['crate', c.tone, { on: c.slot <= level, top: c.slot === level && (level > 0 || c.id === 'e') }]" :style="{ '--i': i }">
        <path v-if="c.slot" class="slot" :d="outline" />
        <g class="drop"><g class="lift">
          <path class="top" :d="faces.top" /><path class="left" :d="faces.left" /><path class="right" :d="faces.right" />
          <path class="tape" :d="faces.tape" /><path class="label" :d="faces.label" />
          <path class="line" :d="outline" /><path class="line" :d="faces.edges" />
        </g></g>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.paw { display: block; overflow: visible; }
.pad * { fill: #f6e3c3; stroke: #2f2019; stroke-width: 7; }
.pad .dark { fill: #825d38; }
.slot { fill: rgb(130 93 56 / 0.08); stroke: #825d38; stroke-width: 3.5; stroke-dasharray: 9 10; stroke-linejoin: round; }
.crate.on .slot { opacity: 0; }

/* Crates: set down with a little weight. */
.drop, .lift { transform-box: fill-box; transform-origin: 50% 100%; }
.crate:not(.on) .drop { opacity: 0; transform: translateY(-70px); transition: opacity .2s, transform .25s ease-in; }
.crate.on .drop { animation: drop .75s calc(var(--i) * 90ms) both; }
.crate.on .lift { transition: translate .3s cubic-bezier(.165, .84, .44, 1); }
@media (hover: hover) { .crate.on .lift:hover { translate: 0 -22px; } }
.crate.top .lift { animation: hop 4.5s 1.5s infinite; }   /* the newest box gets picked up and set down at rest */
.busy .crate.on .lift { animation: wave .7s calc(var(--i) * 70ms) ease-in-out infinite; }
.cheer .crate .drop { animation: none; }
.cheer .crate .lift { animation: wave .5s calc(var(--i) * 50ms) 2 ease-out 0.5s; }
.shake { animation: shake .6s; }

@keyframes drop {
  0% { transform: translateY(-190px); opacity: 0; animation-timing-function: ease-in; }
  50% { transform: none; opacity: 1; }
  60% { transform: scale(1.05, .9); animation-timing-function: ease-out; }
  100% { transform: none; opacity: 1; }
}
@keyframes hop { 0%, 30%, 100% { translate: 0 0; } 15% { translate: 0 -16px; } }
@keyframes wave { 0%, 100% { translate: 0 0; } 50% { translate: 0 -18px; } }
@keyframes shake { 0%, 100% { translate: 0; } 20% { translate: -16px; } 40% { translate: 12px; } 60% { translate: -7px; } 80% { translate: 3px; } }

.crate.brown { --a: #b98a60; --b: #8b6038; --c: #62401f; --d: #e9cfa6; }
.crate.orange { --a: #ffa45e; --b: #ed6b15; --c: #b64a08; --d: #ffe0bd; }
.crate.tan { --a: #f3d7ad; --b: #d3ab77; --c: #a98050; --d: #fff1da; }
.top { fill: var(--a); } .left { fill: var(--b); } .right { fill: var(--c); } .tape { fill: var(--d); }
.label { fill: #fff1da; stroke: #2f2019; stroke-width: 2.5; stroke-linejoin: round; }
.line { fill: none; stroke: #2f2019; stroke-width: 6; stroke-linejoin: round; stroke-linecap: round; }

@media (prefers-reduced-motion: reduce) { .paw * { animation: none !important; transition: none !important; } }
</style>
