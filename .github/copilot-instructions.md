# UI/UX Pro Max Operating Rules (Workspace)

Use these rules for all UI/UX tasks in this repository.

## 1) Design-System First
- Before implementing UI, define: pattern, style, color usage, typography, spacing, interaction behavior.
- Keep output consistent with one coherent style system per screen/flow.
- Prefer existing theme tokens/components in this codebase over introducing new ad-hoc styles.

## 2) Stack-Aware Guidance
- This project is React Native/Expo (web + mobile): optimize for cross-platform behavior.
- Reuse existing components (`ThemedText`, `ThemedTextInput`, `Button`, theme hooks/constants).
- Avoid custom one-off UI primitives if an existing component already covers the need.

## 3) Responsiveness Requirements
- Validate UI behavior for small and large layouts.
- Ensure horizontal overflow has clear affordance (e.g., arrows, indicators, or explicit controls).
- Keep interactions usable on touch and web pointer input.

## 4) Accessibility & Interaction Quality
- Ensure text contrast remains readable.
- Provide visible interactive affordances and clear active states.
- Use smooth, subtle transitions; avoid harsh or distracting motion.
- Respect reduced-motion preferences where motion is introduced.

## 5) Anti-Patterns to Avoid
- Do not mix unrelated visual styles in one screen.
- Avoid random hard-coded colors/shadows when theme tokens exist.
- Avoid noisy gradients/neon styling unless explicitly requested.
- Avoid adding complexity when a simpler pattern solves the problem.

## 6) Delivery Checklist Before Finishing
- UI is consistent with current design system/tokens.
- Responsive behavior is verified (especially small screens).
- Error/empty/loading states remain readable and usable.
- No regressions in existing flows related to edited screens.

## 7) Output Style for UI Tasks
- Explain briefly: chosen pattern, what changed, and why.
- When proposing alternatives, keep to 1-2 practical options max.
- Prioritize production-safe, minimal-diff improvements over broad redesigns.
