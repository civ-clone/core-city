import CanGainCity from '../Rules/CanGainCity';
import City from '../City';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import canGainCity from '../lib/canGainCity';
import { expect } from 'chai';

describe('canGainCity', (): void => {
  const city = {} as City;

  it('should let anyone have a city when no rule is registered', (): void => {
    const ruleRegistry = new RuleRegistry();

    expect(canGainCity(city, new Player(ruleRegistry), ruleRegistry)).true;
  });

  it('should need every rule to allow it', (): void => {
    const ruleRegistry = new RuleRegistry(),
      held = new Player(ruleRegistry),
      free = new Player(ruleRegistry);

    ruleRegistry.register(
      new CanGainCity(new Effect((): boolean => true)),
      new CanGainCity(
        new Effect((city: City, player: Player): boolean => player !== held)
      )
    );

    expect(canGainCity(city, held, ruleRegistry)).false;
    expect(canGainCity(city, free, ruleRegistry)).true;
  });
});
