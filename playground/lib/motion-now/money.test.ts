import { describe, expect, it } from "vitest";
import { convertBand, moneyNote, topCurrency, type Band } from "./money";

const DAY: Band[] = [["Under 150", 0, 150], ["150–249", 150, 250], ["250–349", 250, 350], ["350–449", 350, 450], ["700+", 450, Infinity]];

describe("money", () => {
  it("picks the currency most rows chose, ignoring Other and blanks", () => {
    const rows = [{ C: "USD" }, { C: "EUR" }, { C: "USD" }, { C: "Other" }, { C: "Other" }, { C: "Other" }, { C: "" }];
    expect(topCurrency(rows, "C")).toBe("USD");
  });
  it("keeps answers already in the target currency", () => {
    expect(convertBand("250–349", "EUR", "EUR", DAY)).toBe("250–349");
  });
  it("moves a range by its middle", () => {
    expect(convertBand("250–349", "USD", "EUR", DAY)).toBe("250–349"); // 300 × 0.86 = 258
    expect(convertBand("350–449", "GBP", "EUR", DAY)).toBe("700+"); // 400 × 1.15 = 460
    expect(convertBand("150–249", "USD", "EUR", DAY)).toBe("150–249"); // 172
  });
  it("skips currencies without a rate", () => {
    expect(convertBand("250–349", "Other", "EUR", DAY)).toBe("");
  });
  it("names the rates in the note", () => {
    expect(moneyNote("EUR")).toContain("1 USD = 0.86 EUR, 1 GBP = 1.15 EUR");
  });
});
