// Every character and set the engine knows. New character/set = one file + one line here.
import * as dirk from '../characters/dirk.js';
import * as marleen from '../characters/marleen.js';
import * as kitchen from '../sets/kitchen.js';
import * as garden from '../sets/garden.js';

export const CHARACTERS = { dirk, marleen };
export const SETS = { kitchen, garden };
// Character-relative shots (computed from the speaker's head), available in every set.
export const CHAR_SHOTS = ['face', 'close', 'medium', 'full'];
