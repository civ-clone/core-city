"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CanFoundCity = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * Whether `player` may found a city on `tile`. Every rule must allow it, so with none registered a city may be founded
 * anywhere the other founding checks allow. Ask it wherever a city is founded: a unit's order, a goody hut, the AI's
 * choice of site.
 */
class CanFoundCity extends Rule_1.default {
}
exports.CanFoundCity = CanFoundCity;
exports.default = CanFoundCity;
//# sourceMappingURL=CanFoundCity.js.map