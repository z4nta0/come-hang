


// #region Imports

import { cleanupOutdatedCaches   } from 'workbox-precaching';              // What: Cleanup Outdated Caches. Why: An older version's caches would only take up room. How: This deletes caches an earlier Workbox left.
import { createHandlerBoundToURL } from 'workbox-precaching';              // What: Create Handler Bound To URL. Why: Every address the app answers renders the same page. How: This serves the cached index.html for them.
import { getMessaging            } from 'firebase/messaging/sw';           // What: Get Messaging. Why: FCM delivers pushes to this worker. How: This sets up Messaging's handler, which shows each push.
import { initializeApp           } from 'firebase/app';                    // What: Initialize App. Why: Messaging hangs off a Firebase app. How: This creates it from the web config.
import { NavigationRoute         } from 'workbox-routing';                 // What: Navigation Route. Why: Opening any of the app's addresses is a page navigation. How: This matches them.
import { precacheAndRoute        } from 'workbox-precaching';              // What: Precache And Route. Why: The app opens without a connection. How: This caches the build's files and serves them from the cache.
import { registerRoute           } from 'workbox-routing';                 // What: Register Route. Why: Navigations are served by the app's page. How: This adds the route.
import { tarPatFun               } from './core/push-target.ts';           // What: Target Path Function. Why: A tap on a push opens where its news is. How: This builds the address from the push's data.
import { tarPutFun               } from './platform/push-target-store.ts'; // What: Target Put Function. Why: An app a tap launches may start at its root, so the address is left where it finds it. How: This keeps it in the target database.


import type { FirebaseOptions } from 'firebase/app'; // What: Firebase Options. Why: The web config has a known shape. How: This types it.

// #endregion Imports



/**
 * service-worker.ts = Service Worker
 *
 * @summary
 * The app's one service worker (ARCHITECTURE.md Section 14), built by
 * vite-plugin-pwa, which writes the build's file list into it. A new version
 * takes over as soon as it installs, rather than waiting for every window of
 * the app to close, which an installed app left open could put off for days,
 * so the app's next load runs it. It caches every file the build produced, so
 * the app opens without a connection, and answers every navigation with the
 * app's page, as Netlify does, apart from the legal pages, which are pages of
 * their own, and the sign-in pages Netlify passes through to Firebase under
 * /__/. In a production build it also receives FCM's pushes and shows each
 * one, and a tap on one brings the app forward where the push leads, its group
 * and section, opening it there when it isn't open. The app hands this
 * worker's registration to FCM, so FCM never registers a second worker of its
 * own.
 *
 * Sections:
 *  - Types
 *  - Module State
 *  - Helpers
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Types

declare const self : ServiceWorkerGlobalScope; // What: Self. Why: This file runs as a service worker, where self is the worker's global scope. How: This types it so.

// #endregion Types



// #region Module State

const PRO_CON_STR = import.meta.env.VITE_FIREBASE_CONFIG; // What: Production Config String. Why: Only a production build has a project that FCM pushes from. How: This reads the web config Netlify sets, missing in development.

// #endregion Module State



// #region Helpers

// #region appOpeFun

/**
 * appOpeFun = App Open Function
 *
 * @summary
 * Brings the app forward after a tap on a push, at the address the push
 * leads to: an open window of the app is told the address in a message,
 * which the app follows without reloading, then focused where the browser
 * allows it, and with none open, the address is kept in the target database
 * and a window is opened at it, so an app that starts at its root still finds
 * it.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
 * @param patValStr - Path Value String: The address the push leads to, the
 *                    root or an /open/ entry address.
 *
 * @returns A promise that settles once the app is in front, with no value.
 *
 * @example
 * ```ts
 * appOpeFun('/open/gro1/chat') // => Promise<void>
 * ```
 *
*/

const appOpeFun = async ( patValStr : string ) : Promise< void > => { // What: App Open Function. Why: A push is read by opening the app where its news is. How: This focuses an open window and tells it where to go, or opens one there.


	const winCliArr = await self.clients.matchAll( { includeUncontrolled : true, type : 'window' } ); // What: Window Client Array. Why: An open window is reused rather than doubled. How: This lists the app's windows.


	if ( winCliArr.length > 0 ) { // What: Open Window Block. Why: The app is already open, and a reload would lose its place. How: This brings its first window forward and tells it the address.


		winCliArr[ 0 ].postMessage( { patStr : patValStr } ); // What: Address Message Call. Why: The app opens the push's group and section itself. How: This sends it the address, before the focus, which a browser may refuse.

		await winCliArr[ 0 ].focus().catch( () => undefined ); // What: Focus Call. Why: The app comes forward, and a focus the browser refuses mustn't stop anything. How: This focuses its first window, ignoring a refusal.



		return; // What: Open Window Return. Why: No second window is needed. How: This stops.


	}



	await tarPutFun( patValStr ).catch( ( errCatObj : unknown ) => console.warn( errCatObj ) ); // What: Target Keep Call. Why: An installed app on an iPad opened at its root rather than the address, so the app finds the address as it starts. How: This keeps the address in the target database, logging a failure.

	await self.clients.openWindow( patValStr ); // What: Window Open Call. Why: The app isn't open. How: This opens it at the address, which it reads as it starts.


};

// #endregion appOpeFun

// #endregion Helpers



// #region Module Init

self.addEventListener( 'notificationclick', ( cliEveObj ) => { // What: Notification Click Listener. Why: FCM's own handler opens only a push's link, and the server has no single address to link, since live and staging differ. How: This closes the notification and brings the app forward.


	cliEveObj.notification.close(); // What: Notification Close Call. Why: A read push shouldn't linger. How: This closes it.

	cliEveObj.waitUntil( appOpeFun( tarPatFun( Reflect.get( Object( Reflect.get( Object( cliEveObj.notification.data ), 'FCM_MSG' ) ), 'data' ) ) ) ); // What: Open Wait Call. Why: The browser keeps the worker alive only while it's told to wait. How: This reads the push's data, which FCM keeps under FCM_MSG on the notification it showed, and waits for the app to come forward where it leads.


} );



self.addEventListener( 'install', () => void self.skipWaiting() ); // What: Install Listener. Why: A waiting version would serve the old app until every window closed, which kept one Pixel on an old version (measured 2026-11-11). How: This makes a newly installed version take over at once, so the next load of any window runs it.



cleanupOutdatedCaches(); // What: Cache Cleanup Call. Why: Old caches go once a new version installs. How: This deletes them.

precacheAndRoute( self.__WB_MANIFEST ); // What: Precache Call. Why: The app's files are served without a connection. How: This caches the build's list and serves it.

registerRoute( new NavigationRoute( createHandlerBoundToURL( 'index.html' ), { denylist : [ /^\/(privacy|terms)(\/|$)/, /^\/__\//, /^\/\.well-known\//, /\.(txt|xml)$/ ] } ) ); // What: Navigation Route Call. Why: The app answers at every address it handles, offline too, while the legal pages are their own, /__/ passes through to Firebase's sign-in pages, and the crawler files and the well-known folder should reach their own answers rather than the app. How: This serves the cached page for every navigation but those.



if ( PRO_CON_STR ) getMessaging( initializeApp( JSON.parse( PRO_CON_STR ) as FirebaseOptions ) ); // What: Messaging Setup Call. Why: FCM's handler has to be listening as the worker starts, to show each push. How: This creates the app and Messaging when the build has a project. // What: Type Assertion Note. Why: JSON.parse returns any. How: The as reads it as a web config.

// #endregion Module Init


