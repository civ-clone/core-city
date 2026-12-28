import City from '../City';
import TradeRoute from '../TradeRoute';
import { expect } from 'chai';
import setUpCity from './lib/setUpCity';

describe('TradeRoute', (): void => {
  let home: City, first: City, second: City;

  before(async (): Promise<void> => {
    home = await setUpCity('home');
    first = await setUpCity('first');
    second = await setUpCity('second');
  });

  it('should have no goods, and nothing more to save, unless it is given some', (): void => {
    const route = new TradeRoute(home, first);

    expect(route.goods()).to.equal(null);
    expect(Object.keys(route)).to.not.include('_goods');

    route.setTo(second);

    expect(Object.keys(route)).to.not.include('_goods');
  });

  it('should keep its goods', (): void => {
    const route = new TradeRoute(home, first, 'Wool');

    expect(route.goods()).to.equal('Wool');

    route.setGoods('Silk');

    expect(route.goods()).to.equal('Silk');
  });

  it('should carry what it is given when its partner changes, never what it carried before', (): void => {
    const route = new TradeRoute(home, first, 'Wool');

    route.setTo(second, 'Silk');

    expect(route.to()).to.equal(second);
    expect(route.goods()).to.equal('Silk');

    route.setTo(first);

    expect(route.goods()).to.equal(null);
    expect(Object.keys(route)).to.not.include('_goods');
  });
});
