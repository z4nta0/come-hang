


// #region Imports

import { expect } from '@playwright/test'; // What: Expect. Why: Each check passes only when a built page asks early for its main font. How: This asserts on the raw page and on the requests the page makes.
import { test   } from '@playwright/test'; // What: Test. Why: Each built page is its own test. How: This declares them.

// #endregion Imports



/**
 * preloads.spec.ts = Preloads Spec
 *
 * @summary
 * Checks that the built pages ask for the main font before their stylesheets
 * name it. Figtree arriving after the landing page first drew its text in a
 * fallback font moved the hero's screenshots down, a layout shift PageSpeed
 * counted against the page. Each raw page has to preload Figtree's Latin file
 * ahead of its first stylesheet, and in Chromium and Firefox a browser
 * opening the page has to fetch the file once, so the font face reuses the
 * preload rather than fetching it again. WebKit reuses it only when the file
 * may be cached, which the preview server doesn't allow.
 *
 * Sections:
 *  - Constants
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const FIG_FIL_STR = '/assets/figtree-latin-variable-normal-'; // What: Figtree File String. Why: The preloaded font's name carries a hash that changes with its contents. How: This is its path up to the hash.
const PRE_URL_STR = 'http://localhost:5201';                  // What: Preview URL String. Why: Only the build writes the preload, and only the preview server serves the build. How: This is its address.
const RAW_PAG_ARR = [ '/', '/privacy.html', '/terms.html' ];   // What: Raw Page Array. Why: The app's page and the two legal pages each set their text in Figtree. How: This lists the built page each is served from.

// #endregion Constants



// #region Module Init

for ( const rawPatStr of RAW_PAG_ARR ) { // What: Raw Page Loop. Why: Every built page has to ask early for the font. How: This declares one test per page.


	test( `${ rawPatStr } preloads Figtree ahead of its stylesheets, and the page reuses the preload`, async ( { browserName : broNamStr, page : curPagObj, request : reqConObj } ) => { // What: Font Preload Test. Why: A font found only through a stylesheet can arrive after the text first draws, moving it. How: This reads where the raw page names the font, then opens the page and, outside WebKit, counts the font's requests.


		const rawHtmStr = await ( await reqConObj.get( `${ PRE_URL_STR }${ rawPatStr }` ) ).text(); // What: Raw HTML String. Why: The browser can only start early on what the raw page names. How: This fetches the built page.

		const fonReqArr : string[] = []; // What: Font Request Array. Why: Every fetch of the font is counted. How: This collects each one's address.


		curPagObj.on( 'request', ( reqCurObj ) => { if ( reqCurObj.url().includes( FIG_FIL_STR ) ) fonReqArr.push( reqCurObj.url() ); } ); // What: Request Listener. Why: The page's requests show how often it fetches the font. How: This records each request for Figtree's Latin file.

		await curPagObj.goto( `${ PRE_URL_STR }${ rawPatStr }` ); // What: Page Open Call. Why: The font loads as a visitor's would. How: This opens the built page.

		await expect.poll( () => curPagObj.evaluate( async () => { await document.fonts.ready; return document.fonts.check( '16px Figtree' ); } ) ).toBe( true ); // What: Font Loaded Assertion. Why: Every request for the font has gone out once the page has it. How: This waits until the page's fonts settle with Figtree loaded.

		expect( rawHtmStr.indexOf( `<link rel="preload" as="font" type="font/woff2" crossorigin href="${ FIG_FIL_STR }` ) ).toBeGreaterThan( -1 ); // What: Preload Named Assertion. Why: Without the preload the font waits for a stylesheet. How: This checks the raw page holds the link.
		expect( rawHtmStr.indexOf( FIG_FIL_STR ) ).toBeLessThan( rawHtmStr.indexOf( '<link rel="stylesheet"' ) );                                  // What: Preload First Assertion. Why: Placed after the stylesheets, the preload moved the first paint later in Lighthouse's desktop run. How: This checks it comes ahead of the first stylesheet.


		if ( broNamStr !== 'webkit' ) expect( fonReqArr ).toHaveLength( 1 ); // What: Single Fetch Assertion. Why: A preload the font face can't reuse would fetch the file twice. How: This checks the font was requested once, in Chromium and Firefox only, since WebKit reuses a preloaded font only when the file may be cached, which the preview server never allows and request routing turns off, and it fetched the file once from a local server sending Netlify's year-long cache header (measured 2026-12-27).


	} );


}

// #endregion Module Init


