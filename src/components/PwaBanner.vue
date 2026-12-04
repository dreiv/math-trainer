<script setup lang="ts">
import { useRegisterSW } from 'virtual:pwa-register/vue'
import AppButton from '@/components/AppButton.vue'

const UPDATE_CHECK_MS = 60 * 60 * 1000

const { needRefresh, offlineReady, updateServiceWorker } = useRegisterSW({
  onRegisteredSW(_url, registration) {
    if (!registration) return
    setInterval(() => {
      registration.update().catch(() => undefined)
    }, UPDATE_CHECK_MS)
  },
})

function dismiss(): void {
  needRefresh.value = false
  offlineReady.value = false
}
</script>

<template>
  <div role="status">
    <div
      v-if="needRefresh || offlineReady"
      class="border-b border-indigo-200 bg-indigo-50 text-indigo-950 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-100"
      data-testid="pwa-banner"
    >
      <div class="mx-auto flex max-w-3xl items-center gap-3 px-4 py-2 text-sm">
        <p class="flex-1">
          {{ needRefresh ? 'A new version is available.' : 'Ready to work offline.' }}
        </p>
        <AppButton v-if="needRefresh" size="sm" @click="updateServiceWorker()">Reload</AppButton>
        <AppButton variant="ghost" size="sm" @click="dismiss">
          {{ needRefresh ? 'Later' : 'Dismiss' }}
        </AppButton>
      </div>
    </div>
  </div>
</template>
