# Stage 09: History, chart, export/import

**Read:** `spec-data-model.md` (Storage/export), `spec-ui.md` (ScoreChart, ConfirmDialog).

**Create:** `src/views/HistoryView.vue`, `src/components/ScoreChart.vue`, `src/domain/exportImport.ts`.

- Reka `TabsRoot`: **Sessions** | **Techniques**.
  - Sessions: newest first; date, mode, level, score %, mean time; click → Results. Per-row delete with
    `ConfirmDialog`. Chart of score % over time (line, last 30 sessions) above the list.
  - Techniques: per technique right %, attempts, due date from the cards store; sort by right % ascending.
- `ScoreChart.vue`: register only what you use from Chart.js
  (`Chart.register(LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Filler)`), `Line` from
  `vue-chartjs`, lazy-loaded with `defineAsyncComponent` so it stays out of the main chunk. Colours must work in
  both themes; include an accessible text summary under the canvas.
- `exportImport.ts`: `buildExport(sessions, cards)`, `parseImport(text)` (Valibot, returns a result object, never
  throws), `mergeSessions(existing, incoming)` (by `id`, existing wins).
- Buttons: **Export** (download JSON via a Blob + temporary `<a download>`), **Import** (file input; show how many
  sessions were added; confirm dialog before replacing cards), **Clear all** (confirm dialog).
- Empty state when there is no history.
- Tests: `exportImport.test.ts` (round trip, bad file, duplicate ids), `HistoryView` mount test with 3 sessions.

**Done when:** `pnpm check` is green and the build output shows the chart in its own chunk.
