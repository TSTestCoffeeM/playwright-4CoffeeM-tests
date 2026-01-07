# Notes

This document describes key technical decisions, assumptions, and known limitations
related to this Playwright + TypeScript E2E test project.

---

## Key decisions

### 1. Playwright with TypeScript
Playwright and TypeScript have been selected due to particular recruitment process needs.

### 2. Page Object Model (POM)
The Page Object Model pattern was applied to:
- separate test logic from UI interactions
- improve readability and reusability of code
- make tests easier to maintain when the UI changes
- please be aware POM has not been fully implemented in this case due to the lack of time, but in this specific situation code can clearly show what progress has been made during next days working with new language and framework.

### 3. Assertions instead of hard waits
All tests rely on Playwright assertions (`expect(...)`) rather than fixed time waits.
This improves test stability and reduces flakiness.

### 4. Stable selectors
Selectors are based mostly on xpaths which were carefully prepared for each tests needs

---

## Assumptions

- The application under test is a demo e-commerce website
- Test data (products, prices) is stable and predictable
- Tests are executed in a controlled environment (no heavy traffic or data resets)
- The focus of the task is to cover needed cases, not on full coverage.

---

## Known limitations

- Error handling is limited to basic UI-level validation
- Tests may fail if the application UI changes significantly

---

## Deliberately not implemented

- full POM, adjustment of first tests, better errors coverage - all due to the lack of time.
---

## 🧠 Summary

This project handling cases required in the recruitment process.
This was first time I had a chance to play with Playwright and TypeScript, but all should be working as expected.
Additional personal issue was that for that exercise in TS and Playwright( area for me) I was able to spent only around 4 business days, but can't do more due to the fact my other matters needs attention. No matter of that, I hope that above code will be enough to get a chance to jump to next round.
Thanks, Michał
