


// #region Imports

import { expect } from '@playwright/test'; // What: Expect. Why: The check passes only when the worker took over and served the app offline. How: This asserts on the page.
import { test   } from '@playwright/test'; // What: Test. Why: The worker's caching is its own test. How: This declares it.

// #endregion Imports



/**
 * offline.spec.ts = Offline Spec
 *
 * @summary
 * Checks the app's service worker in the production build, which the
 * preview server serves, in whichever engine the project runs: it registers
 * on the first visit, controls the page from the next load, and opens the
 * app with no connection, at its root and at an address the app answers
 * without a file of its own, while it leaves the crawler files and the
 * well-known folder to the network, and a new version takes over while the
 * app is still open.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



test( 'the service worker takes over and opens the app without a connection', async ( { context, page } ) => { // What: Offline Test. Why: The app should open with no signal, as on a trip to a campsite, with what it last had (Section 14). How: This visits, waits for the worker, reloads offline at the root and at an unknown address, and checks the app shows each time.


	await page.goto( '/' ); // What: First Visit. Why: The first visit installs the worker. How: This opens the app.

	await page.evaluate( async () => { await navigator.serviceWorker.ready; } ); // What: Ready Wait. Why: The worker caches the app as it installs, and is ready once active. How: This waits for it.

	await page.reload(); // What: Online Reload. Why: A worker controls a page from its next load. How: This reloads.

	expect( await page.evaluate( () => navigator.serviceWorker.controller !== null ) ).toBe( true ); // What: Control Check. Why: The worker serves the page now. How: This expects a controller.

	await context.setOffline( true ); // What: Offline Call. Why: The app has to open with no connection. How: This cuts the context's network.

	await page.reload(); // What: Offline Reload. Why: The cached page opens the app. How: This reloads with no network.

	await expect( page.getByRole( 'heading', { level : 1 } ) ).toHaveText( 'Plans made. Fun had. Memories created.' ); // What: Offline Root Check. Why: The app rendered from the cache. How: This waits for the landing page's headline.
	await expect( page.getByText( "You're offline.", { exact : false } ) ).toBeVisible();                             // What: Offline Banner Check. Why: Someone offline should be told what still works (Section 14). How: This waits for the banner's words.

	expect( await page.evaluate( () => document.fonts.ready.then( () => [ ...new Set( [ ...document.fonts ].filter( ( fonFacObj ) => fonFacObj.status === 'loaded' ).map( ( fonFacObj ) => fonFacObj.family.replaceAll( '"', '' ) ) ) ].sort() ) ) ).toEqual( [ 'Bricolage Grotesque', 'Figtree' ] ); // What: Offline Fonts Check. Why: The app should keep its own fonts with no connection, which only works when the worker cached them. How: This waits for the page's fonts to settle and lists the families with a face loaded, which a font the cache missed would leave out.

	await page.goto( '/somewhere/else' ); // What: Offline Unknown Visit. Why: Every address the app answers is served the app's page, as Netlify does. How: This opens an address with no file of its own.

	await expect( page.getByRole( 'heading', { level : 1 } ) ).toHaveText( 'Plans made. Fun had. Memories created.' ); // What: Offline Unknown Check. Why: The worker served the app's page, which replaces the address with its root. How: This waits for the landing page's headline.
	await expect( page ).toHaveURL( '/' );                                                                             // What: Root Address Check. Why: The app keeps no address it doesn't use. How: This waits for the root.


} );



test( 'the service worker passes the crawler files and the well-known folder to the network', async ( { page } ) => { // What: Navigation Denylist Test. Why: The worker answers page requests with the app, so an installed visitor or a tool opening llms.txt, robots.txt, sitemap.xml, or a well-known address would get the app instead. How: This lets the worker take over, opens each address, and checks the worker left each answer to the network, and that llms.txt arrives as itself.


	await page.goto( '/' ); // What: First Visit. Why: The first visit installs the worker. How: This opens the app.

	await page.evaluate( async () => { await navigator.serviceWorker.ready; } ); // What: Ready Wait. Why: The worker is ready once active. How: This waits for it.

	await page.reload(); // What: Online Reload. Why: A worker controls a page from its next load. How: This reloads.

	expect( await page.evaluate( () => navigator.serviceWorker.controller !== null ) ).toBe( true ); // What: Control Check. Why: The worker would answer the visits below. How: This expects a controller.


	for ( const adrValStr of [ '/llms.txt', '/robots.txt', '/sitemap.xml', '/.well-known/ard.json' ] ) { // What: Address Loop. Why: Each machine-read address should skip the worker's app page. How: This visits each.


		const resValObj = await page.goto( adrValStr ); // What: Response Value Object. Why: The response says who answered it. How: This opens the address.


		expect( resValObj?.fromServiceWorker() ).toBe( false ); // What: Network Answer Check. Why: The worker should have left the address alone. How: This expects a response from the network.


	}



	await page.goto( '/llms.txt' ); // What: Summary Visit. Why: The file should arrive as itself. How: This opens it.

	await expect( page.locator( 'body' ) ).toContainText( '# Come Hang' ); // What: Summary Text Check. Why: The app's page would say something else. How: This waits for the file's title line.


} );



test( 'a new version of the service worker takes over while the app is still open', async ( { page } ) => { // What: Update Test. Why: A version that waited for every window to close kept a device on an old app for days. How: This installs the worker, controls the page, installs a second version under another address, and checks it becomes the active worker with the page still open.


	await page.goto( '/' ); // What: First Visit. Why: The first visit installs the worker. How: This opens the app.

	await page.evaluate( async () => { await navigator.serviceWorker.ready; } ); // What: Ready Wait. Why: The first version has to be active before a second arrives. How: This waits for it.

	await page.reload(); // What: Controlled Reload. Why: A waiting version waits only for pages the old one controls. How: This reloads, so the worker controls the page.

	await page.evaluate( async () => { await navigator.serviceWorker.register( '/service-worker.js?ver=2', { scope : '/' } ); } ); // What: Second Version Call. Why: A worker at another address is a new version of the same registration, which the preview server serves with the same file. How: This registers it.

	await expect.poll( () => page.evaluate( async () => ( await navigator.serviceWorker.getRegistration( '/' ) )?.active?.scriptURL ?? '' ), { timeout : 15000 } ).toMatch( /\?ver=2$/ ); // What: Takeover Assertion. Why: The new version should take over without the page closing, where without it it would wait. How: This waits up to 15 seconds for the active worker to be the second version.


} );


