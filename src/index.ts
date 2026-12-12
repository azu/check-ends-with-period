// MIT © 2017 azu
// Match an emoji at the end of text, including sequences such as "❤️" (with U+FE0F), "1️⃣", "👍🏻", "👨‍👩‍👧" and "🇯🇵".
// RGI_Emoji requires the "v" flag (Node.js 20+). The second alternative keeps single text-style emoji such as "©" allowed.
const emojiAtEndRegExp = /(?:\p{RGI_Emoji}|(?![#*0-9])\p{Emoji})$/v;
const exceptionMarkRegExp = /[!?！？)）」』]/;
export type CheckEndsWithPeriodResult = {
    valid: boolean;
    periodMark: string;
    index: number;
    /**
     * [start, end) of periodMark in lineText, in UTF-16 code units (same as String#slice).
     */
    range: [number, number];
}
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
 * @returns {{valid: boolean, periodMark: string, index: number, range: [number, number]}}
 *
 * `index` is index value of last character.
 * If last character is a parts of periodMarks, `index` is the position of periodMark.
 * If last character is not a parts of periodMarks, `index` is the position of the last character.
 * If last character is white space, `index` is the position of starting of white space on the end.
 *
 * `range` is [start, end) of periodMark in lineText, in UTF-16 code units.
 * `lineText.slice(range[0], range[1])` is equal to periodMark.
 */
export const checkEndsWithPeriod = function (lineText: string, {
    periodMarks = ["。", "."],
    allowExceptionMark = true,
    allowEmoji = false,
}: CheckEndsWithPeriodOptions = {}): CheckEndsWithPeriodResult {
    const rangeOfEnd = (mark: string): [number, number] => [lineText.length - mark.length, lineText.length];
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
                index: lastCharacterIndex - 1,
                range: rangeOfEnd(" ")
            };
        }
        const [whiteSpaces] = result;
        return {
            valid: false,
            periodMark: whiteSpaces,
            index: lastCharacterIndex - (whiteSpaces.length - 1),
            range: rangeOfEnd(whiteSpaces)
        };
    }
    // allo exclamation mark and serif symbol
    if (allowExceptionMark && exceptionMarkRegExp.test(periodMark)) {
        return {
            valid: true,
            periodMark,
            index: lastCharacterIndex,
            range: rangeOfEnd(periodMark ?? "")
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
                index: characters.length - [...emoji].length,
                range: rangeOfEnd(emoji)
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
            index: lineText.length - matchMark.length,
            range: rangeOfEnd(matchMark)
        };
    }
    return {
        valid: false,
        periodMark,
        index: lastCharacterIndex,
        range: rangeOfEnd(periodMark ?? "")
    };
};
