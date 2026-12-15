import * as migration_20261211_125154_initial from './20261211_125154_initial';
import * as migration_20261213_171205_p2_01_museum from './20261213_171205_p2_01_museum';
import * as migration_20261214_080016_p2_03_control_room from './20261214_080016_p2_03_control_room';
import * as migration_20261215_073954_p2_04_strata_ii from './20261215_073954_p2_04_strata_ii';

export const migrations = [
  {
    up: migration_20261211_125154_initial.up,
    down: migration_20261211_125154_initial.down,
    name: '20261211_125154_initial',
  },
  {
    up: migration_20261213_171205_p2_01_museum.up,
    down: migration_20261213_171205_p2_01_museum.down,
    name: '20261213_171205_p2_01_museum',
  },
  {
    up: migration_20261214_080016_p2_03_control_room.up,
    down: migration_20261214_080016_p2_03_control_room.down,
    name: '20261214_080016_p2_03_control_room',
  },
  {
    up: migration_20261215_073954_p2_04_strata_ii.up,
    down: migration_20261215_073954_p2_04_strata_ii.down,
    name: '20261215_073954_p2_04_strata_ii'
  },
];
