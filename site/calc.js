(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.TinginysCalculator = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const CAN_GRAMS = 397;
  const MAX_BISCUITS = 20000;
  const BASE_RECIPE = Object.freeze({
    people: 8,
    biscuits: 400,
    butter: 180,
    milk: CAN_GRAMS,
    cocoa: 25,
    nuts: 70
  });

  const RATIOS = Object.freeze({
    butter: BASE_RECIPE.butter / BASE_RECIPE.biscuits,
    milk: BASE_RECIPE.milk / BASE_RECIPE.biscuits,
    cocoa: BASE_RECIPE.cocoa / BASE_RECIPE.biscuits,
    nuts: BASE_RECIPE.nuts / BASE_RECIPE.biscuits
  });

  function finiteNumber(value, fallback) {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
  }

  function clamp(value, minimum, maximum) {
    return Math.min(maximum, Math.max(minimum, value));
  }

  function roundTo(value, step) {
    return Math.round(value / step) * step;
  }

  function condensedMilk(biscuits) {
    const exact = biscuits * RATIOS.milk;
    if (exact <= 0) return { grams: 0, cans: 0, wholeCans: false };

    const cans = Math.max(1, Math.round(exact / CAN_GRAMS));
    const wholeCanWeight = cans * CAN_GRAMS;
    const closeEnough = Math.abs(exact - wholeCanWeight) <= wholeCanWeight * 0.06;

    return closeEnough
      ? { grams: wholeCanWeight, cans, wholeCans: true }
      : { grams: roundTo(exact, 5), cans: 0, wholeCans: false };
  }

  function plural(value, one, few, many) {
    const number = Number(value);
    const n = Number.isFinite(number) ? Math.abs(Math.floor(number)) : 0;
    if (n % 100 >= 11 && n % 100 <= 19) return many;
    if (n % 10 === 1) return one;
    if (n % 10 >= 2 && n % 10 <= 9) return few;
    return many;
  }

  function calculate(options) {
    const input = options && typeof options === "object" ? options : {};
    const mode = input.mode === "biscuits" ? "biscuits" : "people";
    const hunger = clamp(finiteNumber(input.hunger, 1), 0, 2);
    const people = Math.floor(clamp(finiteNumber(input.people, 0), 0, 200));

    const requestedBiscuits = mode === "biscuits"
      ? finiteNumber(input.biscuits, 0)
      : people * 50 * hunger;
    const biscuits = roundTo(clamp(requestedBiscuits, 0, MAX_BISCUITS), 5);
    const withNuts = Boolean(input.nuts);

    if (biscuits === 0) {
      return {
        mode,
        people: mode === "people" ? people : null,
        hunger,
        ingredients: { biscuits: 0, butter: 0, milk: 0, cocoa: 0, nuts: 0 },
        withNuts,
        milkCans: 0,
        wholeCans: false,
        logLengthCm: 0,
        slices: 0,
        chillHours: 6,
        biscuitRatio: 0,
        cocoaSpoons: 0
      };
    }

    const milk = condensedMilk(biscuits);
    const ingredients = {
      biscuits,
      butter: roundTo(biscuits * RATIOS.butter, 5),
      milk: milk.grams,
      cocoa: Math.max(1, Math.round(biscuits * RATIOS.cocoa)),
      nuts: withNuts ? Math.max(5, roundTo(biscuits * RATIOS.nuts, 5)) : 0
    };

    // A 6 cm diameter log holds roughly 31 g of this mixture per centimetre.
    const totalWeight = Object.values(ingredients).reduce((sum, grams) => sum + grams, 0);
    const logLengthCm = Math.max(1, Math.round(totalWeight / 31.3));

    return {
      mode,
      people: mode === "people" ? people : null,
      hunger,
      ingredients,
      withNuts,
      milkCans: milk.cans,
      wholeCans: milk.wholeCans,
      logLengthCm,
      slices: Math.max(1, Math.round(logLengthCm / 2)),
      chillHours: 6,
      biscuitRatio: ingredients.biscuits / totalWeight,
      cocoaSpoons: Math.max(1, Math.round(ingredients.cocoa / 6.5))
    };
  }

  // Scales one ingredient of any recipe. Counted things (eggs, dates) stay whole.
  function scaleAmount(amount, factor, unit) {
    const exact = amount * clamp(finiteNumber(factor, 0), 0, 100);
    if (exact === 0) return 0;
    if (factor === 1) return amount;
    if (unit === "vnt." || exact < 50) return Math.max(1, Math.round(exact));
    return roundTo(exact, 5);
  }

  return { BASE_RECIPE, CAN_GRAMS, calculate, plural, roundTo, scaleAmount };
});
