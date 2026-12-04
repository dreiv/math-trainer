<script setup lang="ts">
import { Moon, Sun } from '@lucide/vue'
import { useDark, useTitle, useToggle } from '@vueuse/core'
import { useTemplateRef, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import AppButton from '@/components/AppButton.vue'
import PwaBanner from '@/components/PwaBanner.vue'
import { storageFailed } from '@/stores/storage'

const APP_TITLE = 'Math Trainer'

const route = useRoute()
const isDark = useDark()
const toggleDark = useToggle(isDark)
const main = useTemplateRef<HTMLElement>('main')

const title = useTitle()
watch(
  () => route.meta.title,
  (page) => {
    title.value = page ? `${page} · ${APP_TITLE}` : APP_TITLE
  },
  { immediate: true },
)

function dismissStorageBanner(): void {
  storageFailed.value = false
}

const NAV_LINK =
  'rounded px-1 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 aria-[current=page]:font-semibold aria-[current=page]:underline dark:focus-visible:outline-indigo-400'
</script>

<template>
  <div class="min-h-dvh bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
    <button
      type="button"
      class="sr-only rounded-lg bg-indigo-600 px-4 py-2 text-white focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      @click="main?.focus()"
    >
      Skip to content
    </button>
    <header class="border-b border-slate-200 dark:border-slate-800">
      <nav class="mx-auto flex max-w-3xl items-center gap-6 px-4 py-3" aria-label="Main">
        <RouterLink :class="[NAV_LINK, 'font-semibold']" :to="{ name: 'home' }">
          {{ APP_TITLE }}
        </RouterLink>
        <RouterLink :class="NAV_LINK" :to="{ name: 'history' }">History</RouterLink>
        <RouterLink :class="NAV_LINK" :to="{ name: 'guide' }">Guide</RouterLink>
        <AppButton
          class="ml-auto"
          variant="ghost"
          size="sm"
          :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
          data-testid="theme-toggle"
          @click="toggleDark()"
        >
          <Sun v-if="isDark" class="size-5" aria-hidden="true" />
          <Moon v-else class="size-5" aria-hidden="true" />
        </AppButton>
      </nav>
    </header>
    <div
      v-if="storageFailed"
      role="alert"
      class="border-b border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100"
      data-testid="storage-banner"
    >
      <div class="mx-auto flex max-w-3xl items-center gap-3 px-4 py-2 text-sm">
        <p class="flex-1">
          Your changes could not be saved: this browser's storage is full or blocked. They are lost
          when you close the page.
        </p>
        <AppButton variant="ghost" size="sm" @click="dismissStorageBanner">Dismiss</AppButton>
      </div>
    </div>
    <PwaBanner />
    <main ref="main" tabindex="-1" class="mx-auto max-w-3xl px-4 py-8 focus:outline-none">
      <RouterView />
    </main>
  </div>
</template>
