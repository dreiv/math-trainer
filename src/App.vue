<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="min-h-dvh bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
    <header class="border-b border-slate-200 dark:border-slate-800">
      <nav class="mx-auto flex max-w-3xl items-center gap-6 px-4 py-3" aria-label="Main">
        <RouterLink class="font-semibold" :to="{ name: 'home' }">Math Trainer</RouterLink>
        <RouterLink :to="{ name: 'history' }">History</RouterLink>
      </nav>
    </header>
    <main class="mx-auto max-w-3xl px-4 py-8">
      <RouterView />
    </main>
  </div>
</template>
