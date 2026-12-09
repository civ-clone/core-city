import City from '../City';
import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * A player lost a city (civ-clone/web-renderer#627): the city, whose loss it is, who took or destroyed it (or `null`),
 *  why, as the capture or the destruction was told (`City#capture`, `City#destroy`), and whether the city is gone.
 *  Processed once for each loss, after the `Captured` or `Destroyed` rules: a capture that destroys the city is the old
 *  owner's loss alone. The rules that judge or tell a loss belong here; `Captured` and `Destroyed` are for what changes
 *  with the city.
 */
export declare class Lost extends Rule<
  [City, Player, Player | null, unknown, boolean],
  void
> {}
export default Lost;
