import assert from "node:assert";
import { describe, it } from "node:test";
import { checkEndsWithPeriod } from "../src/index.ts";
describe("check-ends-with-period", () => {
    describe("when period is end", () => {
        it("should return valid:true result", () => {
            const result = checkEndsWithPeriod("text.", {
                periodMarks: ["."]
            });
            assert.deepEqual(result, {
                valid: true,
                periodMark: ".",
                index: 4,
                range: [4, 5]
            });
        });
        it("multiple marks should return valid:true result", () => {
            const result = checkEndsWithPeriod("テキスト。", {
                periodMarks: [".", "。"]
            });
            assert.deepEqual(result, {
                valid: true,
                periodMark: "。",
                index: 4,
                range: [4, 5]
            });
        });
    });
    describe("range", () => {
        it("should be usable with String#slice even if the text has surrogate pairs", () => {
            const text = "😀テキスト。";
            const result = checkEndsWithPeriod(text);
            assert.deepEqual(result.range, [6, 7]);
            assert.strictEqual(text.slice(...result.range), "。");
        });
    });
    describe("whitespace", () => {
        it("should return valid:false result when whitespace is end", () => {
            const result = checkEndsWithPeriod("text   ");
            assert.deepEqual(result, {
                valid: false,
                periodMark: "   ",
                index: 4,
                range: [4, 7]
            });
        });
    });
    describe("when not allowed mark is end", () => {
        it("should return valid:false result", () => {
            const result = checkEndsWithPeriod("text");
            assert.deepEqual(result, {
                valid: false,
                periodMark: "t",
                index: 3,
                range: [3, 4]
            });
        });
    });

    describe("when exclamation mark is end", () => {
        it("allowExceptionMark:true and should return valid:true result", () => {
            const result = checkEndsWithPeriod("text!", {
                allowExceptionMark: true
            });
            assert.deepEqual(result, {
                valid: true,
                periodMark: "!",
                index: 4,
                range: [4, 5]
            });
        });
        it("allowExceptionMark:false and should return valid:false result", () => {
            const result = checkEndsWithPeriod("text!", {
                allowExceptionMark: false
            });
            assert.deepEqual(result, {
                valid: false,
                periodMark: "!",
                index: 4,
                range: [4, 5]
            });
        });
    });
    describe("when emoji is end", () => {
        it("allowEmoji:true and should return valid:true result", () => {
            const result = checkEndsWithPeriod("text❌", {
                allowEmoji: true
            });
            assert.deepEqual(result, {
                valid: true,
                periodMark: "❌",
                index: 4,
                range: [4, 5]
            });
        });
        it("allowEmoji:false and should return valid:false result", () => {
            const result = checkEndsWithPeriod("text❌", {
                allowEmoji: false
            });
            assert.deepEqual(result, {
                valid: false,
                periodMark: "❌",
                index: 4,
                range: [4, 5]
            });
        });
        it("allowEmoji:true and should return the same result on repeated calls", () => {
            const results = [1, 2, 3].map(() => checkEndsWithPeriod("text❌", { allowEmoji: true }).valid);
            assert.deepEqual(results, [true, true, true]);
        });
        it("allowEmoji:true and should not treat a trailing digit, # or * as emoji", () => {
            for (const text of ["text1", "text#", "text*"]) {
                assert.strictEqual(checkEndsWithPeriod(text, { allowEmoji: true }).valid, false, text);
            }
        });
        it("allowEmoji:true and should allow emoji sequences such as variation selector, keycap, skin tone, ZWJ and flag", () => {
            for (const emoji of ["❤️", "1️⃣", "👍🏻", "👨‍👩‍👧", "🇯🇵"]) {
                const result = checkEndsWithPeriod(`text${emoji}`, { allowEmoji: true });
                assert.deepEqual(result, {
                    valid: true,
                    periodMark: emoji,
                    index: 4,
                    range: [4, 4 + emoji.length]
                }, emoji);
            }
        });
        it("allowEmoji:true and should return range in UTF-16 code units", () => {
            const text = "text😀";
            const result = checkEndsWithPeriod(text, { allowEmoji: true });
            assert.deepEqual(result, {
                valid: true,
                periodMark: "😀",
                index: 4,
                range: [4, 6]
            });
            assert.strictEqual(text.slice(...result.range), "😀");
        });
        it("allowEmoji:true and should allow a text-style emoji without variation selector", () => {
            assert.deepEqual(checkEndsWithPeriod("text©", { allowEmoji: true }), {
                valid: true,
                periodMark: "©",
                index: 4,
                range: [4, 5]
            });
        });
    });
});
