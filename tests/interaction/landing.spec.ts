



// #region Imports

import { expect } from '@playwright/test'; // What: Expect. Why: Each check passes only when the page shows what it should. How: This asserts on what each check reads.
import { test   } from '@playwright/test'; // What: Test. Why: Each behavior is its own test. How: This declares them.


import type { Page } from '@playwright/test'; // What: Page. Why: The helper scrolls a test's page. How: This types it.

// #endregion Imports



/**
 * landing.spec.ts = Landing Spec
 *
 * @summary
 * Checks the landing page's route through a get-together, in whichever
 * engine the project runs: as the page scrolls, its line reaches the pins in
 * order and drops each one, and once the line arrives every pin is down and
 * the whole group is shown. It also checks the hero asks for its Map
 * screenshot, the largest paint on a wide screen, ahead of the page's other
 * images.
 *
 * Sections:
 *  - Helpers
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Helpers

// #region rouScrFun

/**
 * rouScrFun = Route Scroll Function
 *
 * @summary
 * Scrolls the page so the line through the route has drawn the given share
 * of its length, then waits two animation frames, so the scroll event has
 * run and the route has redrawn for it. The route draws its line up to where
 * it crosses 60% of the way down the screen.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param curPagObj - Current Page Object: The page to scroll.
 * @param proValNum - Progress Value Number: The share of the route drawn,
 *                    from 0 to 1.
 *
 * @returns A promise that settles once the route has redrawn, with no value.
 *
 * @example
 * ```ts
 * rouScrFun(page, 0.5) // => Promise<void>
 * ```
 *
*/

const rouScrFun = async ( curPagObj : Page, proValNum : number ) : Promise< void > => await curPagObj.evaluate( async ( proArgNum ) => { // What: Route Scroll Function. Why: Each check reads the route at a known point in its drawing. How: This scrolls the route's crossing line to that share of its height, then waits two frames.


	const rouRecObj = document.querySelector( '[data-route-drawing-active]' )!.getBoundingClientRect(); // What: Route Rect Object. Why: The scroll is worked out from where the route sits. How: This reads its box. // What: Non-Null Note. Why: The route marks itself as drawn by script as soon as it's drawn, which the caller's landing wait covers. How: The ! says it's there.


	window.scrollBy( { behavior : 'instant', top : rouRecObj.top + rouRecObj.height * proArgNum - window.innerHeight * 0.6 } ); // What: Scroll Call. Why: The route's progress follows where it crosses the screen. How: This moves the page so that point lands 60% of the way down, without easing.

	await new Promise( ( resValFun ) => requestAnimationFrame( () => requestAnimationFrame( resValFun ) ) ); // What: Frames Wait. Why: The route redraws on the frame after the scroll. How: This waits two frames.


}, proValNum );

// #endregion rouScrFun

// #endregion Helpers



// #region Module Init

test( 'the route drops its pins in order as the page scrolls, and the group gathers once the line arrives', async ( { page : curPagObj } ) => { // What: Route Drawing Test. Why: Each pin drops when the line reaches it, which depends on measuring where each pin sits along the line. How: This scrolls the route to a few points and checks which pins are down and which members show.


	const pinLocObj = curPagObj.locator( '[data-route-pin]' ); // What: Pin Locator Object. Why: The checks read every pin, the arrival's last. How: This finds them by their role attribute, in order.


	const shoPinFun = () => pinLocObj.evaluateAll( ( pinEleArr ) => pinEleArr.map( ( pinCurEle ) => pinCurEle.hasAttribute( 'data-route-pin-shown' ) ) ); // What: Shown Pins Function. Why: Each check reads which pins have dropped. How: This returns whether each one has, in order.


	await curPagObj.goto( '/' ); // What: Page Load Call. Why: The route is on the landing page. How: This opens the app.

	await expect( curPagObj.getByRole( 'heading', { level : 1 } ) ).toHaveText( 'Plans made. Fun had. Memories created.' ); // What: Landing Wait. Why: The route draws once the landing page shows. How: This waits for its heading.
	await expect( pinLocObj ).toHaveCount( 5 );                                                                             // What: Pin Count Assertion. Why: Four stops and the arrival each have a pin. How: This expects five.

	await rouScrFun( curPagObj, 0.01 ); // What: Start Scroll Call. Why: The line has only just begun. How: This scrolls it to its first stop.

	expect( await shoPinFun() ).toEqual( [ true, false, false, false, false ] ); // What: First Pin Assertion. Why: Only the first pin sits where the line begins. How: This expects it alone down.

	await rouScrFun( curPagObj, 0.6 ); // What: Middle Scroll Call. Why: Partway down, some pins are reached and some aren't. How: This scrolls the line past halfway.


	const midPinArr = await shoPinFun(); // What: Middle Pin Array. Why: The pins down partway are checked as a group. How: This reads them.


	expect( midPinArr.indexOf( false ) ).toBeGreaterThan( 1 );                     // What: Reached Pins Assertion. Why: Past halfway the line has passed at least two stops. How: This expects the first pin still up to come after them.
	expect( midPinArr.slice( midPinArr.indexOf( false ) ) ).not.toContain( true ); // What: Order Assertion. Why: Pins drop in order, as the line reaches each. How: This expects none down after the first still up.

	await rouScrFun( curPagObj, 1 ); // What: End Scroll Call. Why: The line arrives at the route's end. How: This scrolls it all the way.

	expect( await shoPinFun() ).toEqual( [ true, true, true, true, true ] ); // What: All Pins Assertion. Why: Once the line arrives, every pin is down. How: This expects each one down.

	await expect( curPagObj.locator( '[data-route-avatar-shown]' ) ).toHaveCount( 5 ); // What: Gathered Group Assertion. Why: Once the line arrives, the whole group is there. How: This expects all five members shown.


} );



test( "the hero's Map screenshot is the one image fetched at high priority", async ( { page : curPagObj } ) => { // What: Hero Priority Test. Why: On a wide screen the Map phone is the page's largest paint, and PageSpeed asks for it to be fetched first. How: This opens the landing page and checks the one image marked high priority is the Map's.


	const priImaObj = curPagObj.locator( 'img[fetchpriority="high"]' ); // What: Priority Image Object. Why: Only the largest paint should jump the queue. How: This finds every image marked high priority.


	await curPagObj.goto( '/' ); // What: Page Load Call. Why: The hero is on the landing page. How: This opens the app.

	await expect( curPagObj.getByRole( 'heading', { level : 1 } ) ).toHaveText( 'Plans made. Fun had. Memories created.' ); // What: Landing Wait. Why: The hero shows with the landing page. How: This waits for its heading.
	await expect( priImaObj ).toHaveCount( 1 );                                                                             // What: Single Priority Assertion. Why: Marking more than one image would split the head start. How: This expects one.
	await expect( priImaObj ).toHaveAttribute( 'src', /\/map-light-/ );                                                     // What: Map Image Assertion. Why: The Map phone is the largest of the hero's three. How: This checks the image is the Map's screenshot.


} );

// #endregion Module Init


