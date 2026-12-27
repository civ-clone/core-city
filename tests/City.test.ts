import { expect, spy, use } from 'chai';
import Captured from '../Rules/Captured';
import City from '../City';
import Cost from '../Rules/Cost';
import Created from '../Rules/Created';
import Destroyed from '../Rules/Destroyed';
import Lost from '../Rules/Lost';
import Renamed from '../Rules/Renamed';
import Transferred from '../Rules/Transferred';
import WorkedTile from '../WorkedTile';
import { WorkedTileRegistry } from '../WorkedTileRegistry';
import Effect from '@civ-clone/core-rule/Effect';
import {
  DataObject,
  PlainObject,
} from '@civ-clone/core-data-object/DataObject';
import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Yield from '../Rules/Yield';
import YieldModifier from '../Rules/YieldModifier';
import YieldValue from '@civ-clone/core-yield/Yield';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import setUpCity from './lib/setUpCity';
import * as spies from 'chai-spies';

use(spies);

describe('City', (): void => {
  it('should process `Created`, `Destroyed` and `Captured` `Rule`s', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      destroyedSpy = spy(),
      createdSpy = spy(),
      capturedSpy = spy(),
      capturingPlayer = new Player(ruleRegistry),
      destroyingPlayer = new Player(ruleRegistry);

    ruleRegistry.register(
      new Captured(new Effect(capturedSpy)),
      new Created(new Effect(createdSpy)),
      new Destroyed(new Effect(destroyedSpy))
    );

    [destroyedSpy, createdSpy, capturedSpy].forEach(
      (spy) => expect(spy).not.called
    );

    const city = await setUpCity('city #1', ruleRegistry),
      originalPlayer = city.player();

    expect(createdSpy).called.with(city);
    expect(city.originalPlayer()).to.equal(originalPlayer);

    city.capture(capturingPlayer);

    expect(capturedSpy).called.with(
      city,
      capturingPlayer,
      originalPlayer,
      null
    );

    expect(city.player()).to.equal(capturingPlayer);
    expect(city.originalPlayer()).to.equal(originalPlayer);

    // A capture can say why: the rules are passed the cause.
    const cause = { reason: 'incite' };

    city.capture(originalPlayer, cause);

    expect(capturedSpy).called.with(
      city,
      originalPlayer,
      capturingPlayer,
      cause
    );

    city.destroy(destroyingPlayer);

    expect(destroyedSpy).to.called.with(city, destroyingPlayer);
  });

  // civ-clone/web-renderer#2324: a notice told as a city is founded names it.
  it('should be whole when the `Created` rules send it', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      sent: PlainObject[] = [];

    ruleRegistry.register(
      new Created(
        new Effect((city: City): void => {
          // Everything but the city as a reference: a test's player and world aren't whole themselves.
          const { objects } = city.toPlainObject((object: DataObject) =>
            object instanceof DataObject && object !== city
              ? { '#ref': object.id() }
              : object
          );

          sent.push(objects[city.id()]);
        })
      )
    );

    const city = await setUpCity('city #1', ruleRegistry);

    expect(sent).to.have.length(1);
    expect(sent[0].name).to.equal('city #1');
    expect(sent[0].originalPlayer).to.deep.equal({
      '#ref': city.originalPlayer().id(),
    });
    expect(Object.keys(sent[0])).to.include.members(
      city.keys().map((key) => String(key))
    );
  });

  it('should process `Lost` once for each loss, as the player who held the city', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      lost: [City, Player, Player | null, unknown, boolean][] = [],
      capturingPlayer = new Player(ruleRegistry);

    ruleRegistry.register(
      new Lost(
        new Effect(
          (
            city: City,
            player: Player,
            by: Player | null,
            cause: unknown,
            destroyed: boolean
          ): void => {
            lost.push([city, player, by, cause, destroyed]);
          }
        )
      )
    );

    // Taken, and still standing: the old owner's loss, after the `Captured` rules.
    const city = await setUpCity('city #1', ruleRegistry),
      originalPlayer = city.player(),
      cause = { reason: 'incite' };

    city.capture(capturingPlayer, cause);

    expect(lost).to.deep.equal([
      [city, originalPlayer, capturingPlayer, cause, false],
    ]);

    // Taken, and destroyed in the capture (a size 1 city): the old owner's loss alone, told once, not the capturer's.
    const razed = await setUpCity('city #2', ruleRegistry),
      razedOwner = razed.player(),
      order: string[] = [];

    ruleRegistry.register(
      new Captured(
        new Effect((city: City): void => {
          order.push('captured');
          city.destroy();
        })
      ),
      new Destroyed(new Effect((): void => void order.push('destroyed'))),
      new Lost(new Effect((): void => void order.push('lost')))
    );
    lost.length = 0;

    razed.capture(capturingPlayer);

    expect(lost).to.deep.equal([
      [razed, razedOwner, capturingPlayer, null, true],
    ]);
    expect(order).to.deep.equal(['captured', 'destroyed', 'lost']);

    // Destroyed outright (starved, say): its owner's loss, by whoever destroyed it, if anyone, and why.
    const starved = await setUpCity('city #3', ruleRegistry),
      starvedOwner = starved.player(),
      famine = { reason: 'famine' };

    lost.length = 0;
    starved.destroy(null, famine);

    expect(lost).to.deep.equal([[starved, starvedOwner, null, famine, true]]);

    const burnt = await setUpCity('city #4', ruleRegistry),
      burntOwner = burnt.player();

    lost.length = 0;
    burnt.destroy(capturingPlayer);

    expect(lost).to.deep.equal([
      [burnt, burntOwner, capturingPlayer, null, true],
    ]);

    // Destroyed again: no further loss.
    lost.length = 0;
    burnt.destroy(capturingPlayer);

    expect(lost).to.deep.equal([]);
  });

  it('should process `Lost` after the `Captured` rules, and keep a city captured again in its capture marked', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      order: string[] = [],
      lost: [Player, Player | null, boolean][] = [],
      first = new Player(ruleRegistry),
      second = new Player(ruleRegistry);

    ruleRegistry.register(
      // Taken by `first`, a rule hands the city on to `second`, and then, still in `first`'s capture, it is razed.
      new Captured(
        new Effect((city: City, capturingPlayer: Player): void => {
          order.push('captured');

          if (capturingPlayer === first) {
            city.capture(second);
            city.destroy();
          }
        })
      ),
      new Lost(
        new Effect(
          (
            city: City,
            player: Player,
            by: Player | null,
            cause: unknown,
            destroyed: boolean
          ): void => {
            order.push('lost');
            lost.push([player, by, destroyed]);
          }
        )
      )
    );

    const city = await setUpCity('city #1', ruleRegistry),
      originalPlayer = city.player();

    city.capture(first);

    // The inner capture is `first`'s loss, told once it is over; the razing is folded into the outer capture, the
    //  original owner's loss; the destruction is no one's loss of its own.
    expect(lost).to.deep.equal([
      [first, second, false],
      [originalPlayer, first, true],
    ]);
    expect(order).to.deep.equal(['captured', 'captured', 'lost', 'lost']);
  });

  it('should still process `Lost` for a later destruction after a capture that threw', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      lost: boolean[] = [],
      capturingPlayer = new Player(ruleRegistry);

    ruleRegistry.register(
      new Captured(
        new Effect((): void => {
          throw new Error('a rule that fails');
        })
      ),
      new Lost(
        new Effect(
          (
            city: City,
            player: Player,
            by: Player | null,
            cause: unknown,
            destroyed: boolean
          ): void => void lost.push(destroyed)
        )
      )
    );

    const city = await setUpCity('city #1', ruleRegistry);

    expect(() => city.capture(capturingPlayer)).to.throw('a rule that fails');

    city.destroy();

    expect(lost).to.deep.equal([true]);
  });

  it('should process no `Lost` when transferred', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      lostSpy = spy();

    ruleRegistry.register(new Lost(new Effect(lostSpy)));

    const city = await setUpCity('city #1', ruleRegistry);

    city.transfer(new Player(ruleRegistry));

    expect(lostSpy).not.called;
  });

  it('should process only `Transferred` `Rule`s when transferred', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      capturedSpy = spy(),
      transferredSpy = spy(),
      rebel = new Player(ruleRegistry);

    ruleRegistry.register(
      new Captured(new Effect(capturedSpy)),
      new Transferred(new Effect(transferredSpy))
    );

    const city = await setUpCity('city #1', ruleRegistry),
      originalPlayer = city.player();

    city.transfer(rebel);

    expect(transferredSpy).called.once.with(city, rebel, originalPlayer);
    expect(capturedSpy).not.called;
    expect(city.player()).to.equal(rebel);
    expect(city.originalPlayer()).to.equal(originalPlayer);
  });

  it('should be possible to rename the city', async (): Promise<void> => {
    const city = await setUpCity('city #1');

    expect(city.name()).to.equal('city #1');

    city.setName('city #2');

    expect(city.name()).to.equal('city #2');
  });

  it('should process the `Renamed` `Rule`s with the name the city had, and not for the name it has already', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      renamed: [string, string][] = [];

    ruleRegistry.register(
      new Renamed(
        new Effect((city: City, previous: string): void => {
          renamed.push([city.name(), previous]);
        })
      )
    );

    const city = await setUpCity('Thebes', ruleRegistry);

    city.setName('Athens');
    city.setName('Athens');
    city.setName('Sparta');

    expect(renamed).eql([
      ['Athens', 'Thebes'],
      ['Sparta', 'Athens'],
    ]);
  });

  it('should be possible to get yields via `tilesWorked`', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      workedTileRegistry = new WorkedTileRegistry(ruleRegistry),
      city = await setUpCity('name', ruleRegistry, workedTileRegistry),
      tile = city.tile();

    // Nothing in this package creates a `WorkedTile` — the rules that do live
    // in `core-city-growth` and the `civ1-*` plugins — so a city built with a
    // bare `RuleRegistry` works no tiles at all. The test has to supply one,
    // or it is asserting on whatever the shared singleton happens to hold.
    workedTileRegistry.register(new WorkedTile(tile, city));

    ruleRegistry.register(new Yield(new Effect(() => new YieldValue(2))));

    expect(city.tilesWorked().length).to.equal(1);
    expect(city.tilesWorked().entries()).to.include(tile);

    const yields = city.yields();

    expect(yields.length).to.equal(1);
    expect(yields[0]).to.instanceof(YieldValue);
    expect(yields[0].value()).to.equal(2);
  });

  it('should correctly return the expected `Yield`s, applying `YieldModifier`s and `Cost`s', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      city = await setUpCity('name', ruleRegistry);

    (
      [
        [new Yield(new Effect(() => new YieldValue(3, 'BaseValue'))), 3],
        [
          new YieldModifier(
            new Effect(
              (city: City, yields: YieldValue[]) =>
                new YieldValue(
                  Math.floor(reduceYield(yields, YieldValue) * 0.5),
                  'Modifier'
                )
            )
          ),
          4,
        ],
        [new Cost(new Effect(() => new YieldValue(-1, 'Reduction'))), 3],
      ] as [Rule, number][]
    ).forEach(([rule, expectedValue]) => {
      ruleRegistry.register(rule);

      expect(reduceYield(city.yields(), YieldValue)).equal(expectedValue);
    });
  });
  it('should give each `YieldModifier` the base yields, untouched by earlier modifiers', async (): Promise<void> => {
    const ruleRegistry = new RuleRegistry(),
      city = await setUpCity('name', ruleRegistry),
      halfOfBase = () =>
        new YieldModifier(
          new Effect(
            (city: City, yields: YieldValue[], base: YieldValue[]) =>
              new YieldValue(
                Math.floor(reduceYield(base, YieldValue) / 2),
                'Modifier'
              )
          )
        );

    ruleRegistry.register(
      new Yield(new Effect(() => new YieldValue(4, 'BaseValue'))),
      halfOfBase(),
      halfOfBase()
    );

    // 4 + 2 + 2, where reading the running total would give 4 + 2 + 3.
    expect(reduceYield(city.yields(), YieldValue)).equal(8);
  });
});
