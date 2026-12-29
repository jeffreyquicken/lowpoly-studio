// Every character and set the engine knows. New character/set = one file + one line here.
import * as dirk from '../characters/dirk.js';
import * as marleen from '../characters/marleen.js';
import * as kevin from '../characters/kevin.js';
import * as jeanluc from '../characters/jeanluc.js';
import * as joost from '../characters/joost.js';
import * as frietman from '../characters/frietman.js';
import * as vendor from '../characters/vendor.js';
import * as tourist from '../characters/tourist.js';
import * as kitchen from '../sets/kitchen.js';
import * as garden from '../sets/garden.js';
import * as platform from '../sets/platform.js';
import * as frituur from '../sets/frituur.js';
import * as grotemarkt from '../sets/grote-markt.js';
import * as alley from '../sets/alley.js';
import * as street from '../sets/street.js';
import * as xmasmarket from '../sets/xmas-market.js';
import * as grandplace from '../sets/grand-place.js';
import * as crossroads from '../sets/crossroads.js';

export const CHARACTERS = { dirk, marleen, kevin, jeanluc, joost, frietman, vendor, tourist };
export const SETS = { kitchen, garden, platform, frituur, 'grote-markt': grotemarkt, street, alley, 'xmas-market': xmasmarket, 'grand-place': grandplace, crossroads };
// Character-relative shots (computed from the speaker's head), available in every set.
export const CHAR_SHOTS = ['face', 'close', 'medium', 'full'];
