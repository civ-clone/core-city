"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Lost = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * A player lost a city (civ-clone/web-renderer#627): the city, whose loss it is, who took or destroyed it (or `null`),
 *  why, as the capture or the destruction was told (`City#capture`, `City#destroy`), and whether the city is gone.
 *  Processed once for each loss, after the `Captured` or `Destroyed` rules: a capture that destroys the city is the old
 *  owner's loss alone. The rules that judge or tell a loss belong here; `Captured` and `Destroyed` are for what changes
 *  with the city.
 */
class Lost extends Rule_1.default {
}
exports.Lost = Lost;
exports.default = Lost;
//# sourceMappingURL=Lost.js.map