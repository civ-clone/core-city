import City from '../City';
import Player from '@civ-clone/core-player/Player';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
/**
 * Whether every `CanGainCity` rule lets `player` come to have `city` in peace, with `alongside` others at the same time.
 *  The city's own game is asked, unless told otherwise.
 */
export declare const canGainCity: (
  city: City,
  player: Player,
  ruleRegistry?: RuleRegistry,
  alongside?: number
) => boolean;
export default canGainCity;
