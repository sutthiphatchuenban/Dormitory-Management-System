import { describe, it, expect } from "vitest";
import { formatCurrency, formatDate, formatDateLong } from "@/lib/utils";

describe("Formatters", () => {
  describe("formatCurrency", () => {
    it("should format number as Thai Baht", () => {
      expect(formatCurrency(1000)).toBe("฿1,000.00");
      expect(formatCurrency(1500.5)).toBe("฿1,500.50");
      expect(formatCurrency(0)).toBe("฿0.00");
    });

    it("should handle string numbers", () => {
      expect(formatCurrency("1000" as any)).toBe("฿1,000.00");
    });

    it("should handle negative numbers", () => {
      expect(formatCurrency(-500)).toBe("-฿500.00");
    });
  });

  describe("formatDate", () => {
    it("should format date to DD/MM/YYYY", () => {
      const date = new Date("2025-03-15");
      expect(formatDate(date)).toBe("15/03/2025");
    });

    it("should handle Date object", () => {
      const date = new Date(2025, 2, 15); // Month is 0-indexed
      expect(formatDate(date)).toBe("15/03/2025");
    });
  });

  describe("formatDateLong", () => {
    it("should format date with Thai month", () => {
      const date = new Date("2025-03-15");
      const result = formatDateLong(date);
      expect(result).toContain("15");
      expect(result).toContain("มีนาคม");
      expect(result).toContain("2025");
    });
  });
});
