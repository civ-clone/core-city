import {
  DataObject,
  IDataObject,
} from '@civ-clone/core-data-object/DataObject';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { WorkedTileRegistry } from './WorkedTileRegistry';
import CityTileYield from './Rules/CityTileYield';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Tileset from '@civ-clone/core-world/Tileset';
import Yield from '@civ-clone/core-yield/Yield';
export interface ICity extends IDataObject {
  capture(player: Player, cause?: unknown): void;
  destroy(player: Player | null, cause?: unknown): void;
  destroyed(): boolean;
  name(): string;
  originalPlayer(): Player;
  player(): Player;
  tile(): Tile;
  tiles(): Tileset;
  tilesWorked(): Tileset;
  transfer(player: Player): void;
  yields(): Yield[];
}
export declare class City extends DataObject implements ICity {
  static readonly transient: string[];
  private _destroyed;
  private _name;
  private _originalPlayer;
  private _player;
  private _ruleRegistry;
  private _tile;
  private _tiles;
  private _workedTileRegistry;
  constructor(
    player: Player,
    tile: Tile,
    name: string,
    ruleRegistry?: RuleRegistry,
    workedTileRegistry?: WorkedTileRegistry
  );
  /**
   * `cause` says how the city changed hands, for the `Captured` rules that care: what a ruleset passes is up to it (a
   * Diplomat's incite action, say). A conquest passes nothing.
   */
  capture(capturingPlayer: Player, cause?: unknown): void;
  /**
   * Gives the city to `player` without capturing it: it keeps everything it has, and only the `Transferred` rules run,
   *  never the `Captured` ones. For a city that changes hands peacefully, such as one that joins rebels in a civil war.
   */
  transfer(player: Player): void;
  /**
   * `player` is who destroyed the city, if anyone did, and `cause` why, for the `Lost` rules that care: what a ruleset
   *  passes is up to it. The loss is its owner's, unless the city is being captured, when the capture tells it.
   */
  destroy(player?: Player | null, cause?: unknown): void;
  destroyed(): boolean;
  name(): string;
  /** Gives the city `name`, and processes the `Renamed` rules with the name it had. The same name again does nothing. */
  setName(name: string): void;
  originalPlayer(): Player;
  player(): Player;
  tile(): Tile;
  tiles(): Tileset;
  tilesWorked(): Tileset;
  /**
   * The rules the city was made with: the game's own. For a ruleset's seams that ask about this city (which kinds of
   *  specialist it may have, say), so a caller that doesn't pass a registry still gets the game's rules.
   */
  ruleRegistry(): RuleRegistry;
  /**
   * The `CityTileYield` rules that change what a square gives this city: none unless a ruleset registers some. Get them
   *  once and pass them to `tileYields` for each square, when asking about many squares at once.
   */
  tileYieldRules(): CityTileYield[];
  /**
   * What `tile` gives this city: the tile's yields for the city's player, changed by the `CityTileYield` rules, in
   *  order. Everything that asks what a square gives a city asks this, so that the city's yields, how it places its
   *  workers and what a client shows all agree.
   *
   * With no rules, it is `tile.yields(player)` itself: the tile's cached array, which must not be changed. With rules,
   *  each yield is copied first, provider by provider, and the rules change the copies.
   */
  tileYields(tile: Tile, rules?: CityTileYield[]): Yield[];
  yields(): Yield[];
  /**
   * Put the `Tileset` back around the restored tiles.
   *
   * `_tiles` is a registry held as a field, and `core-save-game` writes one as
   * an array of its members — the class around a collection is the one thing
   * the format cannot record. So a loaded city arrives with a plain `Tile[]`
   * here and `tiles()` hands back something whose `entries()` is an array
   * iterator.
   *
   * Only the container, deliberately. Recomputing the fat cross from the
   * `Tiles` rule would be smaller in the file and would read the *world* —
   * which may not have rebuilt its own tiles yet, since hooks run in no
   * particular order. A hook that puts its own class back around its own
   * restored state cannot depend on another one.
   */
  onHydrated(): void;
}
export default City;
