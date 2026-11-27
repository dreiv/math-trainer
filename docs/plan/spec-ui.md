# Spec: UI

Tailwind 4 utility classes, dark mode via the `dark` class **or** system preference (use `useDark` from VueUse,
toggle in the header). Mobile-first; content column `max-w-3xl`. Reka UI provides every interactive primitive.

## Components (src/components/)

| Component              | Built from                      | Purpose                                                        |
| ---------------------- | ------------------------------- | -------------------------------------------------------------- |
| `AppButton.vue`        | `Primitive` from reka-ui        | variants: primary / secondary / ghost; sizes                   |
| `GradeButtons.vue`     | `ToggleGroupRoot/Item` (single) | Right / Close / Wrong, shortcuts 1/2/3, shows auto-grade badge |
| `OptionGroup.vue`      | `ToggleGroupRoot/Item`          | question count (5/10/20) and level (1–5) pickers               |
| `SwitchField.vue`      | `SwitchRoot/Thumb` + label      | settings toggles                                               |
| `SessionProgress.vue`  | `ProgressRoot/Indicator`        | "3 / 10" bar                                                   |
| `TimerDisplay.vue`     | `useRafFn` or `useNow`          | mm:ss.t, tabular numbers                                       |
| `ProblemCard.vue`      | –                               | big prompt, technique title when `showHints`                   |
| `ExplanationPanel.vue` | `CollapsibleRoot`               | method steps; open by default after Respond                    |
| `ConfirmDialog.vue`    | `AlertDialogRoot`               | destructive confirmations                                      |
| `ScoreChart.vue`       | `vue-chartjs` `Line`            | history chart (tree-shaken registration)                       |

Icons: `Play`, `Square` (Stop), `Check`, `X`, `RotateCcw`, `Timer`, `Trophy`, `History`, `Download`, `Upload`,
`Trash2`, `ArrowRight` from `@lucide/vue`.

## Session phases (Session view)

```
asking ──Stop──▶ stopped ──Respond──▶ revealed ──Next──▶ asking … ──last Next──▶ results
```

| Phase    | Shows                                                                              | Keys                           |
| -------- | ---------------------------------------------------------------------------------- | ------------------------------ |
| asking   | prompt, running timer, **Stop**                                                    | Space / Enter = Stop           |
| stopped  | prompt, frozen time, answer input (optional), **Respond**                          | Enter = Respond                |
| revealed | correct answer, steps, error + relative error (if typed), `GradeButtons`, **Next** | 1/2/3 pick grade, Enter = Next |

- The answer input is a plain `<input inputmode="decimal">` with a visible label; its kind comes from `answer.kind`.
  Invalid text → inline `aria-live="polite"` message, stay in `stopped`.
- If nothing was typed, no grade is pre-selected and **Next** is disabled until the user picks one.
- `timeMs` = Asking → Stop (use `performance.now()`), never include thinking after Stop.
- Leaving mid-session: keep the partial session in the store; Home shows **Resume**.
- A **Quit** button ends the session early (with `AlertDialog`) and goes to Results for answered problems.

## Views

- **Home**: title, mode (Mixed / Focus / Diagnostic) as `OptionGroup`, level, count, `showHints` switch, focus
  picker (native `<select>`) when mode = Focus, **Start**, Resume card if a session is open, "due today" count.
- **Session**: described above; header shows `SessionProgress` and a quit button.
- **Results** (`/results/:id`): score percent, points, right/close/wrong counts, median time on right answers,
  level hint, per-technique breakdown table, list of attempts (prompt, your answer, correct, time, grade), buttons
  **Practice again** and **History**.
- **History**: see `stage-09-history.md`.

## Accessibility checklist

Visible focus rings; `aria-live` for the grade feedback; buttons never rely on colour alone (icon + text);
`prefers-reduced-motion` respected; contrast AA in both themes; focus moves to the primary control in each phase.
