// MIT © 2017 azu
// Match an emoji at the end of text, including sequences such as "❤️" (with U+FE0F), "1️⃣", "👍🏻", "👨‍👩‍👧" and "🇯🇵".
// RGI_Emoji requires the "v" flag (Node.js 20+). The second alternative keeps single text-style emoji such as "©" allowed.
// Use the RegExp constructor because TypeScript 4.9 does not know the "v" flag.
const emojiAtEndRegExp = new RegExp(String.raw`(?:\p{RGI_Emoji}|(?![#*0-9])\p{Emoji})$`, "v");
const exceptionMarkRegExp = /[!?！？)）」』]/;
export type CheckEndsWithPeriodOptions = {
    periodMarks?: string[]
    allowExceptionMark?: boolean
    allowEmoji?: boolean;
}
/**
 * Check ends with period.
 * @param {string} lineText
 * @param {string[]} [periodMarks]
 * @param {boolean} [allowExceptionMark] often used at end.
 * @param {boolean} [allowEmoji]
 * @returns {{valid: boolean, periodMark: string, index: number}}
 *
 * `index` is index value of last character.
 * If last character is a parts of periodMarks, `index` is the position of periodMark.
 * If last character is not a parts of periodMarks, `index` is the position of the last character.
 * If last character is white space, `index` is the position of starting of white space on the end.
 */
export const checkEndsWithPeriod = function (lineText: string, {
    periodMarks = ["。", "."],
    allowExceptionMark = true,
    allowEmoji = false,
}: CheckEndsWithPeriodOptions = {}) {
    // サロゲートペアを考慮した文字列長・文字アクセス
    const characters = [...lineText];
    const lastCharacterIndex = characters.length - 1;
    const periodMark = characters[lastCharacterIndex];
    if (/\s/.test(periodMark)) {
        const result = lineText.match(/\s+$/);
        if (!result) {
            // TODO: this case will not ever happen
            return {
                valid: false,
                periodMark: " ",
                index: lastCharacterIndex - 1
            };
        }
        const [whiteSpaces] = result;
        return {
            valid: false,
            periodMark: whiteSpaces,
            index: lastCharacterIndex - (whiteSpaces.length - 1)
        };
    }
    // allo exclamation mark and serif symbol
    if (allowExceptionMark && exceptionMarkRegExp.test(periodMark)) {
        return {
            valid: true,
            periodMark,
            index: lastCharacterIndex
        };
    }
    // allow emoji
    if (allowEmoji) {
        const emojiMatch = lineText.match(emojiAtEndRegExp);
        if (emojiMatch) {
            const [emoji] = emojiMatch;
            return {
                valid: true,
                periodMark: emoji,
                index: characters.length - [...emoji].length
            };
        }
    }
    /**
     * @type {string|undefined}
     */
    const matchMark = periodMarks.find(mark => {
        return lineText.endsWith(mark)
    });
    if (matchMark) {
        return {
            valid: true,
            periodMark: matchMark,
            index: lineText.length - matchMark.length
        };
    }
    return {
        valid: false,
        periodMark,
        index: lastCharacterIndex
    };
};
