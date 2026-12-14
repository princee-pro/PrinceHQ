import * as migration_20261211_125154_initial from './20261211_125154_initial';
import * as migration_20261213_171205_p2_01_museum from './20261213_171205_p2_01_museum';

export const migrations = [
  {
    up: migration_20261211_125154_initial.up,
    down: migration_20261211_125154_initial.down,
    name: '20261211_125154_initial',
  },
  {
    up: migration_20261213_171205_p2_01_museum.up,
    down: migration_20261213_171205_p2_01_museum.down,
    name: '20261213_171205_p2_01_museum'
  },
];
