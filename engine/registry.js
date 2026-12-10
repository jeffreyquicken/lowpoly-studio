// Every character and set the engine knows. New character/set = one file + one line here.
import * as dirk from '../characters/dirk.js';
import * as marleen from '../characters/marleen.js';
import * as kevin from '../characters/kevin.js';
import * as jeanluc from '../characters/jeanluc.js';
import * as joost from '../characters/joost.js';
import * as kitchen from '../sets/kitchen.js';
import * as garden from '../sets/garden.js';
import * as platform from '../sets/platform.js';

export const CHARACTERS = { dirk, marleen, kevin, jeanluc, joost };
export const SETS = { kitchen, garden, platform };
// Character-relative shots (computed from the speaker's head), available in every set.
export const CHAR_SHOTS = ['face', 'close', 'medium', 'full'];
