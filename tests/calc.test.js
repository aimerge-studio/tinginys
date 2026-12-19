import { describe, expect, test } from "bun:test";
const { BASE_RECIPE, CAN_GRAMS, calculate, plural, roundTo, scaleAmount } = require("../site/calc.js");

describe("Lithuanian pluralisation", () => {
  test("handles teens, tens and repeating singular endings", () => {
    const expected = {
      0: "daug",
      1: "vienas",
      2: "keli",
      9: "keli",
      10: "daug",
      11: "daug",
      12: "daug",
      19: "daug",
      20: "daug",
      21: "vienas",
      22: "keli",
      111: "daug",
      121: "vienas"
    };
    for (const [value, form] of Object.entries(expected)) {
      expect(plural(value, "vienas", "keli", "daug")).toBe(form);
    }
  });
});

describe("tinginys calculator", () => {
  test("the default batch matches the base recipe", () => {
    const result = calculate({ people: 8, hunger: 1 });
    expect(result.ingredients).toEqual({
      biscuits: BASE_RECIPE.biscuits,
      butter: BASE_RECIPE.butter,
      milk: BASE_RECIPE.milk,
      cocoa: BASE_RECIPE.cocoa,
      nuts: 0
    });
    expect(result.logLengthCm).toBe(32);
    expect(result.slices).toBe(16);
    expect(result.milkCans).toBe(1);
  });

  test("scaling people and hunger keeps the recipe proportional", () => {
    const normal = calculate({ people: 8, hunger: 1 });
    const double = calculate({ people: 16, hunger: 1 });
    expect(double.ingredients).toEqual({
      biscuits: normal.ingredients.biscuits * 2,
      butter: normal.ingredients.butter * 2,
      milk: normal.ingredients.milk * 2,
      cocoa: normal.ingredients.cocoa * 2,
      nuts: 0
    });
    expect(double.logLengthCm).toBe(normal.logLengthCm * 2);
    expect(double.slices).toBe(normal.slices * 2);

    const light = calculate({ people: 8, hunger: 0.65 });
    expect(light.ingredients.biscuits).toBe(260);
    expect(light.ingredients.butter).toBe(115);
  });

  test("biscuit mode and optional nuts scale from the packet", () => {
    const result = calculate({ mode: "biscuits", biscuits: 800, nuts: true });
    expect(result.ingredients).toEqual({
      biscuits: 800,
      butter: 360,
      milk: CAN_GRAMS * 2,
      cocoa: 50,
      nuts: 140
    });
    expect(result.wholeCans).toBe(true);
    expect(result.biscuitRatio).toBeGreaterThan(0);
    expect(result.biscuitRatio).toBeLessThan(1);
  });

  test("rounding returns amounts a person can measure", () => {
    const result = calculate({ mode: "biscuits", biscuits: 333 });
    expect(result.ingredients.biscuits % 5).toBe(0);
    expect(result.ingredients.butter % 5).toBe(0);
    expect(result.ingredients.milk % 5).toBe(0);
    expect(result.ingredients.cocoa).toBe(21);
    expect(Number.isInteger(result.logLengthCm)).toBe(true);
    expect(roundTo(122.6, 5)).toBe(125);
  });

  test("zero and negative batches contain no ingredients", () => {
    for (const result of [
      calculate({ people: 0 }),
      calculate({ people: -10 }),
      calculate({ mode: "biscuits", biscuits: 0 }),
      calculate({ mode: "biscuits", biscuits: -400 }),
      calculate({ people: 8, hunger: -1 })
    ]) {
      expect(result.ingredients).toEqual({ biscuits: 0, butter: 0, milk: 0, cocoa: 0, nuts: 0 });
      expect(result.logLengthCm).toBe(0);
      expect(result.slices).toBe(0);
      expect(result.chillHours).toBe(6);
    }
  });

  test("silly inputs stay finite and bounded", () => {
    expect(calculate({ mode: "biscuits", biscuits: "a whole cupboard" }).ingredients.biscuits).toBe(0);
    expect(calculate({ mode: "biscuits", biscuits: Infinity }).ingredients.biscuits).toBe(0);
    expect(calculate({ people: 3.9, hunger: "unknown" }).people).toBe(3);

    const huge = calculate({ people: 1000000, hunger: 1000000, nuts: true });
    expect(huge.people).toBe(200);
    expect(huge.hunger).toBe(2);
    expect(huge.ingredients.biscuits).toBe(20000);
    for (const grams of Object.values(huge.ingredients)) expect(Number.isFinite(grams)).toBe(true);
  });
});

test("any recipe scales to amounts a person can measure", () => {
  expect(scaleAmount(397, 1, "g")).toBe(397);
  expect(scaleAmount(180, 2, "g")).toBe(360);
  expect(scaleAmount(25, 0.5, "g")).toBe(13);
  expect(scaleAmount(150, 1.25, "ml")).toBe(190);
  expect(scaleAmount(3, 0.25, "vnt.")).toBe(1);
  expect(scaleAmount(180, 0, "g")).toBe(0);
  expect(scaleAmount(180, -3, "g")).toBe(0);
  expect(scaleAmount(180, "daug", "g")).toBe(0);
});
