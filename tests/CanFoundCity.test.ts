import CanFoundCity from '../Rules/CanFoundCity';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';
import { expect } from 'chai';

describe('CanFoundCity', (): void => {
  const allowed = (ruleRegistry: RuleRegistry, tile: Tile, player: Player) =>
    ruleRegistry
      .process(CanFoundCity, tile, player)
      .every((result: boolean): boolean => result);

  it('allows founding when no rule is registered', (): void => {
    const ruleRegistry = new RuleRegistry(),
      tile = {} as Tile,
      player = new Player(ruleRegistry);

    expect(allowed(ruleRegistry, tile, player)).true;
  });

  it('refuses founding when a rule refuses', (): void => {
    const ruleRegistry = new RuleRegistry(),
      refused = {} as Tile,
      other = {} as Tile,
      player = new Player(ruleRegistry);

    ruleRegistry.register(
      new CanFoundCity(new Effect((tile: Tile): boolean => tile !== refused))
    );

    expect(allowed(ruleRegistry, refused, player)).false;
    expect(allowed(ruleRegistry, other, player)).true;
  });
});
