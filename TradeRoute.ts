import City from './City';
import DataObject from '@civ-clone/core-data-object/DataObject';
import keysChanged from '@civ-clone/core-registry/keysChanged';

/**
 * A trade route held by `from()`, its home city, to `to()`. A route is one-way: only `from()` gains by it. What a route
 * is worth, how many a city can hold and when one replaces another are up to the ruleset; replacing a route changes
 * its `to()` (and its `goods()`), so it keeps its place among the city's routes.
 */
export class TradeRoute extends DataObject {
  private _from: City;
  private _to: City;
  /**
   * What the route carries, by a key the ruleset chooses. Only ever assigned, never initialised, as a unit's name is: a
   *  route whose ruleset keeps no goods has no such property, so it's saved as it was before routes could carry any.
   *  Read through `goods()`, which also covers a route loaded from an older save.
   */
  private declare _goods?: string;

  constructor(from: City, to: City, goods: string | null = null) {
    super();

    this._from = from;
    this._to = to;

    this.addKey('from', 'to');

    this.setGoods(goods);
  }

  from(): City {
    return this._from;
  }

  /** What the route carries, or `null` where none is kept. */
  goods(): string | null {
    return this._goods ?? null;
  }

  setGoods(goods: string | null): void {
    if (goods === null) {
      delete this._goods;

      return;
    }

    this._goods = goods;
  }

  /** Points the route at another partner, carrying `goods` (none unless given: the old partner's don't stay). */
  setTo(to: City, goods: string | null = null): void {
    this._to = to;
    this.setGoods(goods);

    keysChanged(this);
  }

  to(): City {
    return this._to;
  }
}

export default TradeRoute;
