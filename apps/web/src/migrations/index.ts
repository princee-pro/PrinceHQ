import * as migration_20261211_125154_initial from './20261211_125154_initial';
import * as migration_20261213_171205_p2_01_museum from './20261213_171205_p2_01_museum';
import * as migration_20261214_080016_p2_03_control_room from './20261214_080016_p2_03_control_room';
import * as migration_20261217_133104_s1_studio_foundation from './20261217_133104_s1_studio_foundation';
import * as migration_20261220_105344_s2_studio_ii from './20261220_105344_s2_studio_ii';
import * as migration_20261223_141110_s4_alignment from './20261223_141110_s4_alignment';
import * as migration_20261224_132939_s5a_wayfinding from './20261224_132939_s5a_wayfinding';
import * as migration_20261224_141001_s5b_rooms from './20261224_141001_s5b_rooms';
import * as migration_20261224_164531_s6b_materials from './20261224_164531_s6b_materials';
import * as migration_20261224_171425_s6c_words from './20261224_171425_s6c_words';
import * as migration_20261224_171928_s6d_cv from './20261224_171928_s6d_cv';
import * as migration_20261226_145800_s9b_pages from './20261226_145800_s9b_pages';
import * as migration_20261226_151546_s9c_first_met from './20261226_151546_s9c_first_met';
import * as migration_20261226_190115_s20b_tours from './20261226_190115_s20b_tours';
import * as migration_20261226_191622_s20c_first_met from './20261226_191622_s20c_first_met';
import * as migration_20261226_200335_s20d_parts from './20261226_200335_s20d_parts';
import * as migration_20261227_063200_s21b_first_met_range from './20261227_063200_s21b_first_met_range';
import * as migration_20261227_065020_s21c_operations from './20261227_065020_s21c_operations';
import * as migration_20261227_070159_s21d_shares from './20261227_070159_s21d_shares';
import * as migration_20261227_071108_s21e_histories from './20261227_071108_s21e_histories';
import * as migration_20261227_073047_s21g_chronicle from './20261227_073047_s21g_chronicle';
import * as migration_20261227_091649_s22b_both_sides from './20261227_091649_s22b_both_sides';
import * as migration_20261227_120906_s22d_library from './20261227_120906_s22d_library';
import * as migration_20261227_123001_s22e_made_with from './20261227_123001_s22e_made_with';
import * as migration_20261229_170442_s23a_publications from './20261229_170442_s23a_publications';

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
    up: migration_20261217_133104_s1_studio_foundation.up,
    down: migration_20261217_133104_s1_studio_foundation.down,
    name: '20261217_133104_s1_studio_foundation',
  },
  {
    up: migration_20261220_105344_s2_studio_ii.up,
    down: migration_20261220_105344_s2_studio_ii.down,
    name: '20261220_105344_s2_studio_ii',
  },
  {
    up: migration_20261223_141110_s4_alignment.up,
    down: migration_20261223_141110_s4_alignment.down,
    name: '20261223_141110_s4_alignment',
  },
  {
    up: migration_20261224_132939_s5a_wayfinding.up,
    down: migration_20261224_132939_s5a_wayfinding.down,
    name: '20261224_132939_s5a_wayfinding',
  },
  {
    up: migration_20261224_141001_s5b_rooms.up,
    down: migration_20261224_141001_s5b_rooms.down,
    name: '20261224_141001_s5b_rooms',
  },
  {
    up: migration_20261224_164531_s6b_materials.up,
    down: migration_20261224_164531_s6b_materials.down,
    name: '20261224_164531_s6b_materials',
  },
  {
    up: migration_20261224_171425_s6c_words.up,
    down: migration_20261224_171425_s6c_words.down,
    name: '20261224_171425_s6c_words',
  },
  {
    up: migration_20261224_171928_s6d_cv.up,
    down: migration_20261224_171928_s6d_cv.down,
    name: '20261224_171928_s6d_cv',
  },
  {
    up: migration_20261226_145800_s9b_pages.up,
    down: migration_20261226_145800_s9b_pages.down,
    name: '20261226_145800_s9b_pages',
  },
  {
    up: migration_20261226_151546_s9c_first_met.up,
    down: migration_20261226_151546_s9c_first_met.down,
    name: '20261226_151546_s9c_first_met',
  },
  {
    up: migration_20261226_190115_s20b_tours.up,
    down: migration_20261226_190115_s20b_tours.down,
    name: '20261226_190115_s20b_tours',
  },
  {
    up: migration_20261226_191622_s20c_first_met.up,
    down: migration_20261226_191622_s20c_first_met.down,
    name: '20261226_191622_s20c_first_met',
  },
  {
    up: migration_20261226_200335_s20d_parts.up,
    down: migration_20261226_200335_s20d_parts.down,
    name: '20261226_200335_s20d_parts',
  },
  {
    up: migration_20261227_063200_s21b_first_met_range.up,
    down: migration_20261227_063200_s21b_first_met_range.down,
    name: '20261227_063200_s21b_first_met_range',
  },
  {
    up: migration_20261227_065020_s21c_operations.up,
    down: migration_20261227_065020_s21c_operations.down,
    name: '20261227_065020_s21c_operations',
  },
  {
    up: migration_20261227_070159_s21d_shares.up,
    down: migration_20261227_070159_s21d_shares.down,
    name: '20261227_070159_s21d_shares',
  },
  {
    up: migration_20261227_071108_s21e_histories.up,
    down: migration_20261227_071108_s21e_histories.down,
    name: '20261227_071108_s21e_histories',
  },
  {
    up: migration_20261227_073047_s21g_chronicle.up,
    down: migration_20261227_073047_s21g_chronicle.down,
    name: '20261227_073047_s21g_chronicle',
  },
  {
    up: migration_20261227_091649_s22b_both_sides.up,
    down: migration_20261227_091649_s22b_both_sides.down,
    name: '20261227_091649_s22b_both_sides',
  },
  {
    up: migration_20261227_120906_s22d_library.up,
    down: migration_20261227_120906_s22d_library.down,
    name: '20261227_120906_s22d_library',
  },
  {
    up: migration_20261227_123001_s22e_made_with.up,
    down: migration_20261227_123001_s22e_made_with.down,
    name: '20261227_123001_s22e_made_with',
  },
  {
    up: migration_20261229_170442_s23a_publications.up,
    down: migration_20261229_170442_s23a_publications.down,
    name: '20261229_170442_s23a_publications'
  },
];
