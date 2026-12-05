import { describe, expect, it } from "vitest";

import { parseTime } from "./motion";

describe("parseTime", () => {
  it("reads milliseconds", () => {
    expect(parseTime("200ms")).toBe(200);
    expect(parseTime(" 120ms ")).toBe(120);
  });

  it("reads seconds, which is how the minified stylesheet spells them", () => {
    expect(parseTime(".2s")).toBe(200);
    expect(parseTime("0.42s")).toBe(420);
    expect(parseTime("1s")).toBe(1000);
  });

  it("is NaN when there is no time", () => {
    expect(parseTime("")).toBeNaN();
    expect(parseTime("auto")).toBeNaN();
  });
});
