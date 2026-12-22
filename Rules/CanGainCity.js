"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CanGainCity = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * Whether `player` may come to have `city`, which is another's, without taking it by force. Every rule must allow it, so
 * with none registered anyone may. Ask it (`canGainCity`) wherever a city changes hands in peace, before anything is
 * paid: an incitement, a revolt, a treaty. The AI also asks it before it sets out to capture one. A capture isn't
 * refused: what becomes of a city its captor can't have is for a `Captured` rule.
 *
 * The number is how many other cities would come to them at the same time, as by one treaty.
 */
class CanGainCity extends Rule_1.default {
}
exports.CanGainCity = CanGainCity;
exports.default = CanGainCity;
//# sourceMappingURL=CanGainCity.js.map