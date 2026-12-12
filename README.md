# check-ends-with-period [![Actions Status: test](https://github.com/azu/check-ends-with-period/workflows/test/badge.svg)](https://github.com/azu/check-ends-with-period/actions?query=workflow%3A"test")

Check the text is ends with period mark.

## Install

Requires Node.js 20.19.0 or later.
This package is ESM only. CommonJS can load it with `require()` on Node.js 20.19.0+ and 22.12.0+ ([require(esm)](https://nodejs.org/api/modules.html#loading-ecmascript-modules-using-require)):

```js
const { checkEndsWithPeriod } = require("check-ends-with-period");
```

Install with [npm](https://www.npmjs.com/):

    npm install check-ends-with-period

## Usage

```js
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
 * If last character is white space, `index` is the position of starting of white space.
 *
 * `range` is [start, end) of periodMark in lineText, in UTF-16 code units.
 * `lineText.slice(range[0], range[1])` is equal to periodMark.
 */
const checkEndsWithPeriod = function(lineText, {
    periodMarks = ["。", "."],
    allowExceptionMark = true,
    allowEmoji = false,
} = {}) {
    
}
```

## Example

```js
import { checkEndsWithPeriod } from "check-ends-with-period";
// valid: periodMark
checkEndsWithPeriod("text.", {
    periodMarks: ["."]
});
/**
{
    valid: true,
    periodMark: ".",
    index: 4,
    range: [4, 5]
}
*/

// invalid: forget periodMark
checkEndsWithPeriod("text");
/**
{
    valid: false,
    periodMark: "t",
    index: 3,
    range: [3, 4]
}
*/

// invalid: white space
checkEndsWithPeriod("text   ");
/*
{
    valid: false,
    periodMark: "   ",
    index: 4,
    range: [4, 7]
}
*/

// valid: allow emoji option
checkEndsWithPeriod("text❌", {
    allowEmoji: true
});
/*
{
    valid: true,
    periodMark: "❌",
    index: 4,
    range: [4, 5]
}
*/

// valid: emoji sequences such as "❤️" (with variation selector), "1️⃣", "👍🏻", "👨‍👩‍👧" and "🇯🇵"
// periodMark is the whole emoji sequence, and range covers the whole sequence
checkEndsWithPeriod("text❤️", {
    allowEmoji: true
});
/*
{
    valid: true,
    periodMark: "❤️",
    index: 4,
    range: [4, 6]
}
*/
```


## Changelog

See [Releases page](https://github.com/azu/check-ends-with-period/releases).

## Running tests

Install devDependencies and Run `pnpm test`:

    pnpm install && pnpm test

## Contributing

Pull requests and stars are always welcome.

For bugs and feature requests, [please create an issue](https://github.com/azu/check-ends-with-period/issues).

1. Fork it!
2. Create your feature branch: `git checkout -b my-new-feature`
3. Commit your changes: `git commit -am 'Add some feature'`
4. Push to the branch: `git push origin my-new-feature`
5. Submit a pull request :D

## Author

- [github/azu](https://github.com/azu)
- [twitter/azu_re](https://twitter.com/azu_re)

## License

MIT © azu
