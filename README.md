# Amer Karim — Transformer and Turns Ratio

The transformer part of the electromagnetic-induction chapter as a working page: the turns ratio, the secondary
voltage and current it gives, whether the transformer steps the voltage up or down, and the efficiency and losses
of a real one measured from both sides.

Live page: <https://amerkarim8.github.io/Amer-Karim-Transformer-Turns-Ratio/>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **The turns ratio** N_s/N_p with the step-up, step-down or same-voltage case named in words.
- **The secondary voltage** from V_s = V_p × N_s/N_p, and **the secondary current** from the power staying the
  same in an ideal transformer, so the current falls exactly as the voltage rises.
- **The whole ideal transformer** in one answer: ratio, kind, both voltages, both currents and the power, with the
  power on the secondary side printed beside it as the check.
- **The efficiency of a real one** from the four readings (primary volts and amps, secondary volts and amps), with
  the input power, output power, efficiency as a fraction and a percentage, the watts lost, and a plain statement
  of whether the readings are physically possible at all.
- Refusals: zero or negative turns or voltages, a negative current, an output power above the input, a zero input
  power, and text where a number belongs.

## Worked cases

- 12 V across 100 turns with 500 on the secondary: ratio 5, a step-up transformer, 60 V out, and 10 A in becomes
  2 A out, both sides carrying 120 W.
- 240 V at 0.5 A in against 24 V at 4.5 A out: 120 W in, 108 W out, 90 per cent efficient with 12 W lost.

## What it does not do

No core losses or magnetising current, no phase, no load curves, and no temperature rise: the efficiency comes
from the four readings you give it rather than from a physical model of the core.

## Why the numbers can be trusted

`lib.js` holds the maths and is loaded by both the page and the suite. The suite checks the ratio and the kind in
three cases, three secondary voltages, two secondary currents against the power they imply, that a whole ideal
transformer keeps the power equal on both sides, the efficiency and its loss in two cases including the perfect
one, a real transformer from both sides with both a possible and an impossible reading set, that the loss stays
in proportion when the scale changes tenfold, every refusal, and that the file defines its global in a bare
context with no module.

```
npm test
```

## Files

- `lib.js` — the maths, no DOM, works in the page and in Node.
- `index.html` — the page, two sections, Arabic labels, numbers isolated left to right.
- `test/transformer.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22 and checks the page still loads `lib.js`.

MIT licensed.