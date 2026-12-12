import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const T = require("../lib.js");

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} should be ${b}`);

test("the turns ratio and which way it goes", () => {
  const up = T.turnsRatio(100, 500);
  close(up.ratio, 5);
  assert.equal(up.kind, "رافع للجهد");
  const down = T.turnsRatio(500, 100);
  close(down.ratio, 0.2);
  assert.equal(down.kind, "خافض للجهد");
  assert.equal(T.turnsRatio(200, 200).kind, "نفس الجهد");
});

test("the secondary voltage follows the ratio", () => {
  close(T.secondaryVoltage(12, 100, 500).voltage, 60);
  close(T.secondaryVoltage(240, 1000, 100).voltage, 24);
  close(T.secondaryVoltage(230, 2000, 2000).voltage, 230);
});

test("the current falls when the voltage rises", () => {
  const c = T.secondaryCurrent(12, 10, 60);
  close(c.current, 2);
  close(c.primaryPower, 120);
  const d = T.secondaryCurrent(240, 1, 24);
  close(d.current, 10);
});

test("a whole ideal transformer keeps the power the same", () => {
  const r = T.ideal(12, 100, 500, 10);
  close(r.secondaryVoltage, 60);
  close(r.secondaryCurrent, 2);
  close(r.primaryVoltage * r.primaryCurrent, r.secondaryVoltage * r.secondaryCurrent);
  close(r.power, 120);
});

test("the efficiency and what is lost", () => {
  const e = T.efficiency(900, 1000);
  close(e.efficiency, 0.9);
  close(e.percent, 90);
  close(e.lost, 100);
  close(T.efficiency(1000, 1000).efficiency, 1);
});

test("a real transformer from both sides", () => {
  const r = T.realTransformer(240, 0.5, 24, 4.5);
  close(r.inputPower, 120);
  close(r.outputPower, 108);
  close(r.efficiency, 0.9);
  close(r.lost, 12);
  assert.equal(r.possible, true);
  assert.equal(T.realTransformer(24, 1, 240, 1).possible, false);
});

test("the losses stay in proportion", () => {
  const small = T.efficiency(90, 100);
  const big = T.efficiency(900, 1000);
  close(small.efficiency, big.efficiency);
  close(small.lost * 10, big.lost);
});

test("what it refuses, and the global for a bare page", () => {
  assert.throws(() => T.turnsRatio(0, 100), /أكبر من صفر/);
  assert.throws(() => T.turnsRatio(100, -5), /أكبر من صفر/);
  assert.throws(() => T.turnsRatio("abc", 100), /لازم يكون رقم/);
  assert.throws(() => T.secondaryVoltage(0, 100, 200), /أكبر من صفر/);
  assert.throws(() => T.efficiency(1200, 1000), /أكبر من الداخلة/);
  assert.throws(() => T.efficiency(100, 0), /أكبر من صفر/);
  assert.throws(() => T.secondaryCurrent(12, -1, 60), /سالب/);
  assert.throws(() => T.realTransformer(0, 1, 10, 1), /أكبر من صفر|صفر/);

  const code = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const box = { Math: Math, Number: Number, isFinite: isFinite };
  box.globalThis = box;
  vm.createContext(box);
  vm.runInContext(code, box);
  assert.equal(typeof box.Transformer.ideal, "function");
  close(box.Transformer.ideal(12, 100, 500, 10).secondaryVoltage, 60);
});