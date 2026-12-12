// Amer Karim Transformer and Turns Ratio - the turns ratio, the secondary voltage and current it gives,
// whether the transformer steps up or down, and the losses that make a real one less than perfect (no DOM)
(function (root) {
  'use strict';

  function positive(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    if (n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  function notNegative(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    if (n < 0) throw new Error(name + ' مش ممكن يكون سالب');
    return n;
  }

  function turnsRatio(primaryTurns, secondaryTurns) {
    var np = positive(primaryTurns, 'عدد لفات الابتدائي');
    var ns = positive(secondaryTurns, 'عدد لفات الثانوي');
    var ratio = ns / np;
    return {
      ratio: ratio,
      kind: ratio > 1 ? 'رافع للجهد' : (ratio < 1 ? 'خافض للجهد' : 'نفس الجهد'),
      primaryTurns: np,
      secondaryTurns: ns
    };
  }

  function secondaryVoltage(primaryVoltage, primaryTurns, secondaryTurns) {
    var vp = positive(primaryVoltage, 'جهد الابتدائي');
    var t = turnsRatio(primaryTurns, secondaryTurns);
    return { voltage: vp * t.ratio, ratio: t.ratio, kind: t.kind, primaryVoltage: vp };
  }

  function secondaryCurrent(primaryVoltage, primaryCurrent, secondaryVolts) {
    var vp = positive(primaryVoltage, 'جهد الابتدائي');
    var ip = notNegative(primaryCurrent, 'تيار الابتدائي');
    var vs = positive(secondaryVolts, 'جهد الثانوي');
    return { current: vp * ip / vs, primaryPower: vp * ip };
  }

  function ideal(primaryVoltage, primaryTurns, secondaryTurns, primaryCurrent) {
    var v = secondaryVoltage(primaryVoltage, primaryTurns, secondaryTurns);
    var c = secondaryCurrent(primaryVoltage, primaryCurrent, v.voltage);
    return {
      primaryVoltage: primaryVoltage,
      secondaryVoltage: v.voltage,
      ratio: v.ratio,
      kind: v.kind,
      primaryCurrent: primaryCurrent,
      secondaryCurrent: c.current,
      power: c.primaryPower
    };
  }

  function efficiency(outputPower, inputPower) {
    var out = notNegative(outputPower, 'القدرة الخارجة');
    var inp = positive(inputPower, 'القدرة الداخلة');
    if (out > inp) throw new Error('القدرة الخارجة مش ممكن تكون أكبر من الداخلة');
    return { efficiency: out / inp, lost: inp - out, percent: out / inp * 100 };
  }

  function realTransformer(primaryVoltage, primaryCurrent, secondaryVoltage, secondaryCurrent) {
    var pin = positive(primaryVoltage, 'جهد الابتدائي') * notNegative(primaryCurrent, 'تيار الابتدائي');
    var pout = notNegative(secondaryVoltage, 'جهد الثانوي') * notNegative(secondaryCurrent, 'تيار الثانوي');
    if (pin === 0) throw new Error('القدرة الداخلة صفر، مفيش كفاءة تتحسب');
    return {
      inputPower: pin,
      outputPower: pout,
      efficiency: pout / pin,
      percent: pout / pin * 100,
      lost: pin - pout,
      possible: pout <= pin
    };
  }

  var api = {
    turnsRatio: turnsRatio,
    secondaryVoltage: secondaryVoltage,
    secondaryCurrent: secondaryCurrent,
    ideal: ideal,
    efficiency: efficiency,
    realTransformer: realTransformer
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Transformer = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);