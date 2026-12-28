import City from './City';
import DataObject from '@civ-clone/core-data-object/DataObject';
/**
 * A trade route held by `from()`, its home city, to `to()`. A route is one-way: only `from()` gains by it. What a route
 * is worth, how many a city can hold and when one replaces another are up to the ruleset; replacing a route changes
 * its `to()` (and its `goods()`), so it keeps its place among the city's routes.
 */
export declare class TradeRoute extends DataObject {
  private _from;
  private _to;
  /**
   * What the route carries, by a key the ruleset chooses. Only ever assigned, never initialised, as a unit's name is: a
   *  route whose ruleset keeps no goods has no such property, so it's saved as it was before routes could carry any.
   *  Read through `goods()`, which also covers a route loaded from an older save.
   */
  private _goods?;
  constructor(from: City, to: City, goods?: string | null);
  from(): City;
  /** What the route carries, or `null` where none is kept. */
  goods(): string | null;
  setGoods(goods: string | null): void;
  /** Points the route at another partner, carrying `goods` (none unless given: the old partner's don't stay). */
  setTo(to: City, goods?: string | null): void;
  to(): City;
}
export default TradeRoute;
