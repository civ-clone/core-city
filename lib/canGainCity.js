"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.canGainCity = void 0;
const CanGainCity_1 = require("../Rules/CanGainCity");
/**
 * Whether every `CanGainCity` rule lets `player` come to have `city` in peace, with `alongside` others at the same time.
 *  The city's own game is asked, unless told otherwise.
 */
const canGainCity = (city, player, ruleRegistry = city.ruleRegistry(), alongside = 0) => ruleRegistry
    .process(CanGainCity_1.default, city, player, alongside)
    .every((allowed) => allowed);
exports.canGainCity = canGainCity;
exports.default = exports.canGainCity;
//# sourceMappingURL=canGainCity.js.map