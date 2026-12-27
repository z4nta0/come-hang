



// #region Imports

import { SHO_WID_ARR } from './shot-widths.ts'; // What: Shot Width Array. Why: Each screenshot is offered at every width it's saved at. How: This lists them, the full capture last.

// #endregion Imports



/**
 * shots.ts = Landing Shots
 *
 * @summary
 * The landing page's screenshots, each saved by the screenshot script at
 * several widths in light and dark. It finds every copy's built address and
 * hands the page a screen's copies as a srcset, so the browser fetches only
 * the width it shows, along with the full capture for an image's src.
 *
 * Sections:
 *  - Types
 *  - Constants
 *  - Helpers
 *  - Exports
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Types

type ShoNamTyp = 'bring' | 'chat' | 'events' | 'map'; // What: Shot Name Type. Why: Each screen captured has a name of its own. How: This lists them, as the files begin.
type ShoSchTyp = 'dark' | 'light';                    // What: Shot Scheme Type. Why: Each screen is saved in both color schemes. How: This lists them, as the files name them.

// #endregion Types



// #region Constants

const SHO_URL_OBJ = import.meta.glob< string >( './*.webp', { eager : true, import : 'default' } ); // What: Shot URL Object. Why: The page needs every copy's built address. How: The build turns this into an import of each WebP beside this file, keyed by its path, such as `./chat-light-280.webp`.

// #endregion Constants



// #region Helpers

// #region shoUrlFun

/**
 * shoUrlFun = Shot URL Function
 *
 * @summary
 * Returns the built address of one screenshot copy, and throws when the
 * screenshot script hasn't saved it, so a missing copy fails the build's
 * tests rather than leaving the page an empty address.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param namValStr - Name Value String: The screen.
 * @param schValStr - Scheme Value String: The color scheme.
 * @param widValNum - Width Value Number: The copy's width in pixels.
 *
 * @returns The copy's built address.
 *
 * @example
 * ```ts
 * shoUrlFun('chat', 'light', 280) // => '/assets/chat-light-280-Dyoek0Xp.webp'
 * ```
 *
*/

const shoUrlFun = ( namValStr : ShoNamTyp, schValStr : ShoSchTyp, widValNum : number ) : string => { // What: Shot URL Function. Why: Every copy is found the same way. How: This reads it from the glob by its file name.


	const shoUrlStr : string | undefined = SHO_URL_OBJ[ `./${ namValStr }-${ schValStr }-${ widValNum }.webp` ]; // What: Shot URL String. Why: The copy's address, or nothing when it's missing. How: This reads it by the name the script saves it under.


	if ( shoUrlStr === undefined ) throw new Error( `The ${ namValStr } screenshot has no ${ schValStr } copy at ${ widValNum }px; run npm run screenshots.` ); // What: Missing Copy Guard. Why: A missing file should fail loudly. How: This throws, naming it.



	return shoUrlStr; // What: URL Return. Why: The caller sets it on the image. How: This returns it.


};

// #endregion shoUrlFun



// #region shoFulFun

/**
 * shoFulFun = Shot Full Function
 *
 * @summary
 * Returns the built address of a screen's full capture in light, the widest
 * copy, which an image names as its src for a browser that reads no srcset.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param namValStr - Name Value String: The screen.
 *
 * @returns The full capture's built address.
 *
 * @example
 * ```ts
 * shoFulFun('map') // => '/assets/map-light-585-C7kPJQJD.webp'
 * ```
 *
*/

const shoFulFun = ( namValStr : ShoNamTyp ) : string => shoUrlFun( namValStr, 'light', SHO_WID_ARR[ SHO_WID_ARR.length - 1 ] ); // What: Shot Full Function. Why: An image's src is its full capture. How: This reads the last, widest copy in light.

// #endregion shoFulFun



// #region shoSetFun

/**
 * shoSetFun = Shot Set Function
 *
 * @summary
 * Returns a screen's copies in one color scheme as a srcset, each address
 * followed by its width, so the browser can pick the smallest copy that's
 * sharp at the size the image is shown and the screen's density.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param namValStr - Name Value String: The screen.
 * @param schValStr - Scheme Value String: The color scheme.
 *
 * @returns The srcset.
 *
 * @example
 * ```ts
 * shoSetFun('chat', 'dark') // => '/assets/chat-dark-280-....webp 280w, ...'
 * ```
 *
*/

const shoSetFun = ( namValStr : ShoNamTyp, schValStr : ShoSchTyp ) : string => SHO_WID_ARR.map( ( widValNum ) => `${ shoUrlFun( namValStr, schValStr, widValNum ) } ${ widValNum }w` ).join( ', ' ); // What: Shot Set Function. Why: An image offers every width. How: This joins each copy's address with its width.

// #endregion shoSetFun

// #endregion Helpers



// #region Exports

export { shoFulFun, shoSetFun, type ShoNamTyp }; // What: Named Exports. Why: The hero and the route offer the screenshots, and the route's stops name their screen. How: This exports the two lookups and the screen names' type.

// #endregion Exports


