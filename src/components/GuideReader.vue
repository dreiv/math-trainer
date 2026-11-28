<script setup lang="ts">
import { useMediaQuery } from '@vueuse/core'
import { nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { GUIDE_CHAPTERS } from '@/lib/guide'
import GuideProse from './GuideProse.vue'
import LazyDiagram from './LazyDiagram.vue'

const route = useRoute()
const router = useRouter()
const root = useTemplateRef<HTMLElement>('root')

// The contents start open where there is room, and closed on a phone so the text comes first.
const roomy = useMediaQuery('(min-width: 40rem)')
const contentsOpen = ref(roomy.value)

const LINK =
  'rounded hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:focus-visible:outline-indigo-400'

/**
 * The app uses hash routing, so a plain `#section` link would be read as a route. A section is
 * addressed as `#/guide?s=section` instead, which can also be shared or bookmarked.
 */
function href(id: string): string {
  return router.resolve({ name: 'guide', query: { s: id } }).href
}

const GIVE_UP_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
let release = (): void => {}

/**
 * Diagrams are drawn as they come near the screen, which makes the page taller above the target
 * after the jump. Keep the target at the top for a moment, until the page settles or the reader
 * scrolls on their own.
 */
function hold(target: HTMLElement): void {
  release()
  if (!root.value || typeof ResizeObserver === 'undefined') return
  const observer = new ResizeObserver(() => target.scrollIntoView({ block: 'start' }))
  observer.observe(root.value)
  const timer = setTimeout(() => release(), 2000)
  release = () => {
    observer.disconnect()
    clearTimeout(timer)
    for (const type of GIVE_UP_EVENTS) window.removeEventListener(type, release)
    release = () => {}
  }
  for (const type of GIVE_UP_EVENTS) window.addEventListener(type, release, { passive: true })
}

async function jump(id: unknown): Promise<void> {
  if (typeof id !== 'string') return
  if (id === 'contents') contentsOpen.value = true
  await nextTick()
  const target = document.getElementById(id)
  if (!target) return
  target.scrollIntoView({ block: 'start' })
  target.focus({ preventScroll: true })
  hold(target)
}

/** One handler for every link on the page. Replacing, not pushing, keeps Back for leaving the page. */
function onClick(event: MouseEvent): void {
  const plain = event.button === 0 && !(event.metaKey || event.ctrlKey || event.shiftKey)
  if (event.defaultPrevented || !plain || !(event.target instanceof Element)) return
  const id = event.target.closest<HTMLElement>('a[data-target]')?.dataset.target
  if (!id) return
  event.preventDefault()
  if (route.query.s === id) void jump(id)
  else void router.replace({ query: { s: id } })
}

// Back and Forward, and a link that arrives with a section already in it.
watch(() => route.query.s, jump)
onMounted(() => jump(route.query.s))
onBeforeUnmount(() => release())
</script>

<template>
  <div ref="root" class="space-y-10" @click="onClick">
    <details
      id="contents"
      tabindex="-1"
      :open="contentsOpen"
      class="rounded-xl border border-slate-200 p-4 focus:outline-none dark:border-slate-800"
      @toggle="contentsOpen = ($event.target as HTMLDetailsElement).open"
    >
      <summary
        class="cursor-pointer rounded text-lg font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:focus-visible:outline-indigo-400"
      >
        Contents
      </summary>
      <nav aria-label="Guide contents" class="mt-3">
        <ol class="gap-x-8 sm:columns-2">
          <li v-for="chapter in GUIDE_CHAPTERS" :key="chapter.id" class="break-inside-avoid">
            <a
              :href="href(chapter.id)"
              :data-target="chapter.id"
              :class="[LINK, 'block py-1.5 text-sm']"
            >
              {{ chapter.title }}
            </a>
          </li>
        </ol>
      </nav>
    </details>

    <article
      v-for="chapter in GUIDE_CHAPTERS"
      :key="chapter.id"
      :aria-labelledby="chapter.id"
      class="space-y-4 border-t border-slate-200 pt-8 dark:border-slate-800"
    >
      <h2
        :id="chapter.id"
        tabindex="-1"
        class="scroll-mt-4 text-xl font-semibold focus:outline-none"
      >
        <a :href="href(chapter.id)" :data-target="chapter.id" :class="LINK">{{ chapter.title }}</a>
      </h2>
      <template v-for="(block, i) in chapter.blocks" :key="i">
        <h3
          v-if="block.kind === 'heading'"
          :id="block.id"
          tabindex="-1"
          class="scroll-mt-4 pt-2 text-base font-semibold focus:outline-none"
        >
          <a :href="href(block.id)" :data-target="block.id" :class="LINK">{{ block.text }}</a>
        </h3>
        <GuideProse v-else-if="block.kind === 'markdown'" :markdown="block.text" />
        <LazyDiagram v-else :source="block.source" />
      </template>
      <p class="text-sm">
        <a :href="href('contents')" data-target="contents" :class="[LINK, 'inline-block py-1']">
          ↑ Contents
        </a>
      </p>
    </article>
  </div>
</template>
