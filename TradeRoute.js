"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TradeRoute = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const keysChanged_1 = require("@civ-clone/core-registry/keysChanged");
/**
 * A trade route held by `from()`, its home city, to `to()`. A route is one-way: only `from()` gains by it. What a route
 * is worth, how many a city can hold and when one replaces another are up to the ruleset; replacing a route changes
 * its `to()` (and its `goods()`), so it keeps its place among the city's routes.
 */
class TradeRoute extends DataObject_1.default {
    constructor(from, to, goods = null) {
        super();
        this._from = from;
        this._to = to;
        this.addKey('from', 'to');
        this.setGoods(goods);
    }
    from() {
        return this._from;
    }
    /** What the route carries, or `null` where none is kept. */
    goods() {
        var _a;
        return (_a = this._goods) !== null && _a !== void 0 ? _a : null;
    }
    setGoods(goods) {
        if (goods === null) {
            delete this._goods;
            return;
        }
        this._goods = goods;
    }
    /** Points the route at another partner, carrying `goods` (none unless given: the old partner's don't stay). */
    setTo(to, goods = null) {
        this._to = to;
        this.setGoods(goods);
        (0, keysChanged_1.default)(this);
    }
    to() {
        return this._to;
    }
}
exports.TradeRoute = TradeRoute;
exports.default = TradeRoute;
//# sourceMappingURL=TradeRoute.js.map