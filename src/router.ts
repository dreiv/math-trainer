import { createRouter, createWebHashHistory } from 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    /** Page name shown in the document title; the home page has none. */
    title?: string
  }
}

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: () => import('./views/HomeView.vue') },
    {
      path: '/session',
      name: 'session',
      meta: { title: 'Practice' },
      component: () => import('./views/SessionView.vue'),
    },
    {
      path: '/results/:id',
      name: 'results',
      meta: { title: 'Results' },
      component: () => import('./views/ResultsView.vue'),
    },
    {
      path: '/history',
      name: 'history',
      meta: { title: 'History' },
      component: () => import('./views/HistoryView.vue'),
    },
    {
      path: '/guide',
      name: 'guide',
      meta: { title: 'Guide' },
      component: () => import('./views/GuideView.vue'),
    },
    { path: '/:pathMatch(.*)*', redirect: { name: 'home' } },
  ],
})
