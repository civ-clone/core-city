import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
import Tile from '@civ-clone/core-world/Tile';
/**
 * Whether `player` may found a city on `tile`. Every rule must allow it, so with none registered a city may be founded
 * anywhere the other founding checks allow. Ask it wherever a city is founded: a unit's order, a goody hut, the AI's
 * choice of site.
 */
export declare class CanFoundCity extends Rule<[Tile, Player], boolean> {}
export default CanFoundCity;
