import City from '../City';
import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * Whether `player` may come to have `city`, which is another's, without taking it by force. Every rule must allow it, so
 * with none registered anyone may. Ask it (`canGainCity`) wherever a city changes hands in peace, before anything is
 * paid: an incitement, a revolt, a treaty. The AI also asks it before it sets out to capture one. A capture isn't
 * refused: what becomes of a city its captor can't have is for a `Captured` rule.
 *
 * The number is how many other cities would come to them at the same time, as by one treaty.
 */
export declare class CanGainCity extends Rule<
  [City, Player, number],
  boolean
> {}
export default CanGainCity;
