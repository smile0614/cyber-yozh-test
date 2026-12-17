import { describe, expect, it } from "vitest";
import { capitalize, excerpt, initials, toProse } from "./format";

describe("excerpt", () => {
  it("не трогает короткий текст, но схлопывает переносы", () => {
    expect(excerpt("short\ntext")).toBe("short text");
  });

  it("режет по границе слова и ставит многоточие", () => {
    const result = excerpt("lorem ipsum dolor sit amet consectetur", 20);
    expect(result).toBe("lorem ipsum dolor…");
    expect(result.length).toBeLessThanOrEqual(21);
  });
});

describe("toProse", () => {
  it("собирает строки jsonplaceholder в предложения", () => {
    expect(toProse("quia et suscipit\nsuscipit recusandae\n")).toBe("Quia et suscipit. Suscipit recusandae.");
  });
});

describe("misc", () => {
  it("capitalize / initials", () => {
    expect(capitalize("qui est esse")).toBe("Qui est esse");
    expect(initials("id labore ex")).toBe("IL");
    expect(initials("solo")).toBe("SO");
  });
});
