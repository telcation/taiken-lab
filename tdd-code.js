// 送料計算の Java コード（中身の行）と、同じ動きをする関数の組
"use strict";
const I = "        ";
const CODES = {
  zero: [["return 0; // まだ仮の書き方"], a => 0],
  r800: [["return 800;"], a => 800],
  r500: [["return 500;"], a => 500],
  all: [["if (amount >= 3000) { return 0; }", "if (amount >= 1000) { return 500; }", "return 800;"], a => a >= 3000 ? 0 : a >= 1000 ? 500 : 800],
  two: [["if (amount >= 1000) { return 500; }", "return 800;"], a => a >= 1000 ? 500 : 800],
  twoGt: [["if (amount > 1000) { return 500; }", "return 800;"], a => a > 1000 ? 500 : 800],
  after: [["if (amount >= 1000) { return 500; }", "if (amount >= 3000) { return 0; }", "return 800;"], a => a >= 1000 ? 500 : a >= 3000 ? 0 : 800],
  equal: [["if (amount == 3000) { return 0; }", "if (amount >= 1000) { return 500; }", "return 800;"], a => a === 3000 ? 0 : a >= 1000 ? 500 : 800],
  bug1: [["if (amount >= 3000) { return 0; }", "if (amount > 1000) { return 500; }", "return 800;"], a => a >= 3000 ? 0 : a > 1000 ? 500 : 800],
  bug2: [["if (amount > 3000) { return 0; }", "if (amount >= 1000) { return 500; }", "return 800;"], a => a > 3000 ? 0 : a >= 1000 ? 500 : 800],
  bug3: [["if (amount >= 3000) { return 0; }", "if (amount >= 999) { return 500; }", "return 800;"], a => a >= 3000 ? 0 : a >= 999 ? 500 : 800],
  bug4: [["if (amount >= 2999) { return 0; }", "if (amount >= 1000) { return 500; }", "return 800;"], a => a >= 2999 ? 0 : a >= 1000 ? 500 : 800],
  messy: [["int f = 800;", "if (amount >= 1000) {", "    if (amount >= 3000) {", "        f = 0;", "    } else {", "        f = 500;", "    }", "}", "return f;"], a => a >= 1000 ? (a >= 3000 ? 0 : 500) : 800],
  gt: [["if (amount > 2999) { return 0; }", "if (amount > 999) { return 500; }", "return 800;"], a => a > 2999 ? 0 : a > 999 ? 500 : 800]
};
const javaCode = key => ["public class ShippingFee {", "", "    // 買った金額 amount から、送料を返す", "    public static int fee(int amount) {",
  ...CODES[key][0].map(t => I + t), "    }", "}"];
const javaTests = tests => ["import static org.junit.jupiter.api.Assertions.assertEquals;", "import org.junit.jupiter.api.Test;", "", "class ShippingFeeTest {",
  ...tests.flatMap(([a, f]) => ["", "    @Test", `    void 金額${a}円の送料は${f}円() {`, `        assertEquals(${f}, ShippingFee.fee(${a}));`, "    }"]), "}"];
if (typeof module !== "undefined") module.exports = { CODES, javaCode, javaTests };
