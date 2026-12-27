


// #region Imports

import { depConFun     } from '../../deploy-files.ts'; // What: Deploy Config Function. Why: A build's project is read from its config. How: This reads it.
import { depRedFun     } from '../../deploy-files.ts'; // What: Deploy Redirects Function. Why: The sign-in passthrough is checked as a build writes it. How: This fills in the redirects.
import { execFileSync  } from 'node:child_process';    // What: Exec File Sync. Why: The dependency check asks npm itself. How: This runs npm audit and returns its output.
import { expect        } from '@playwright/test';      // What: Expect. Why: Each check passes only when the policy and the build are what they should be. How: This asserts on what each check reads, such as the audit's counts.
import { fileURLToPath } from 'node:url';              // What: File URL To Path. Why: The repo root npm works from sits two folders above this file, with the build folder, dist/, inside it. How: This turns each one's URL into a path.
import { heaAllFun     } from '../support/headers.ts'; // What: Headers All Function. Why: The checks test the policy Netlify really sends. How: This reads the /* block of public/_headers.
import { join          } from 'node:path';             // What: Join. Why: A built file's path is its folder plus its name. How: This joins them with the right separator.
import { readdirSync   } from 'node:fs';               // What: Read Directory Sync. Why: Every built file is searched for secrets. How: This lists the build folder's entries, recursively.
import { readFileSync  } from 'node:fs';               // What: Read File Sync. Why: Each built file's text is searched. How: This reads a built file.
import { relative      } from 'node:path';             // What: Relative. Why: A match is reported by its path inside the build. How: This trims the build folder off a file's path.
import { test          } from '@playwright/test';      // What: Test. Why: Each check is its own test. How: This declares them.

// #endregion Imports



/**
 * headers.spec.ts = Headers Spec
 *
 * @summary
 * Checks the security policy and what ships rather than a page, so it runs in
 * the Chromium project only, since a file reads the same in every engine. The
 * headers public/_headers sends, as a build fills them in for its project or
 * for none, have to hold the app to its own strict policy, such as refusing
 * framing. The production build, which the security suite's preview server
 * builds before the run, has to hold no private key or provider token, and
 * none of the development member switcher or its seed. npm audit has to find
 * no high or critical advisory in the shipped dependencies of the app or the
 * Cloud Functions, and skips with a message when npm's registry can't be
 * reached.
 *
 * Sections:
 *  - Constants
 *  - Module Init
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



// #region Constants

const BIN_EXT_REG = /\.(ico|png|webp|woff2)$/;                                              // What: Binary Extension Regular Expression. Why: Images and fonts hold no text to search, and their bytes could match a pattern by chance. How: This matches the built file types the secret search skips.
const DIS_DIR_STR = fileURLToPath( new URL( '../../dist/', import.meta.url ) );             // What: Distribution Directory String. Why: The secret search reads what visitors download. How: This resolves the build folder, dist/.
const FUN_DIR_STR = fileURLToPath( new URL( '../../functions/', import.meta.url ) );        // What: Functions Directory String. Why: The Cloud Functions ship dependencies from their own lockfile. How: This resolves the functions folder.
const HEA_PAT_STR = fileURLToPath( new URL( '../../public/_headers', import.meta.url ) );   // What: Headers Path String. Why: The manifest's rule is checked in the file Netlify reads. How: This resolves public/_headers.
const RED_PAT_STR = fileURLToPath( new URL( '../../public/_redirects', import.meta.url ) ); // What: Redirects Path String. Why: The sign-in passthrough is checked in the file Netlify reads. How: This resolves public/_redirects.
const ROO_DIR_STR = fileURLToPath( new URL( '../..', import.meta.url ) );                   // What: Root Directory String. Why: npm audit reads the app's lockfile at the repo root. How: This resolves the repo root.

const PRO_CON_OBJ = { appChkBoo : true, datUrlStr : 'https://come-hang-live-default-rtdb.firebaseio.com', proIdeStr : 'come-hang-live' }; // What: Project Config Object. Why: A deploy build fills the files in for its project. How: This stands in for the live project, with App Check on.

const AUD_DIR_ARR = [ // What: Audit Directory Array. Why: The app and the Cloud Functions each ship dependencies from their own lockfile. How: Each row names a package folder and what ships from it.


	{ dirStr : ROO_DIR_STR, labStr : 'app'             }, // What: App Audit Row. Why: The app's dependencies reach every visitor. How: This names the repo root.
	{ dirStr : FUN_DIR_STR, labStr : 'Cloud Functions' }  // What: Functions Audit Row. Why: The functions' dependencies run on the server with full access to the data. How: This names the functions folder.


];

const SEC_PAT_ARR = [ // What: Secret Pattern Array. Why: A key pasted into the source would ship to every visitor. How: Each entry matches one well-known kind of private key or provider token.


	/-----BEGIN [A-Z ]*PRIVATE KEY-----/, // What: Private Key Pattern. Why: A private key's file always opens with this line. How: This matches it.
	/AIza[0-9A-Za-z_-]{35}/,              // What: Google Key Pattern. Why: The app ships no Firebase web config yet, so any Google key here is a mistake; once that config arrives, its browser key is allowed and named in CLAUDE.md. How: This matches a Google API key.
	/AKIA[0-9A-Z]{16}/,                   // What: AWS Key Pattern. Why: An AWS access key opens with AKIA. How: This matches one.
	/gh[opsu]_[0-9A-Za-z]{36}/,           // What: GitHub Token Pattern. Why: A GitHub token opens with a short type prefix. How: This matches a personal, OAuth, app, or user token.
	/sk_live_[0-9A-Za-z]{20,}/,           // What: Stripe Key Pattern. Why: A live Stripe secret key opens with sk_live_. How: This matches one.
	/xox[abprs]-[0-9A-Za-z-]{10,}/        // What: Slack Token Pattern. Why: A Slack token opens with xox and a type letter. How: This matches one.


];

const DEV_MAR_ARR = [ // What: Development Marker Array. Why: The member switcher and its seed belong to the dev server alone. How: Each entry is text only they hold.


	'come-hang-dev-member', // What: Profile Key Marker. Why: The switcher keeps the tab's member under this key. How: This names it.
	'Seed demo group',      // What: Seed Button Marker. Why: The switcher's seed button reads this. How: This names it.
	'seed-frame'            // What: Seed Frame Marker. Why: The seed loads its frames from this page. How: This names it.


];

// #endregion Constants



// #region Module Init

test.skip( ( { browserName : broNamStr } ) => broNamStr !== 'chromium', 'These checks read files, which are the same in every engine, so they run in Chromium only.' ); // What: Chromium Only Skip. Why: Running a file check three times proves nothing more. How: This skips every test in the file outside the Chromium project.



// #region Headers Checks

test( 'the content security policy allows only the app itself', () => { // What: Content Security Policy Test. Why: A strict policy stops injected or third-party script from running, the main defense against cross-site scripting. How: This reads the policy, checks each directive it depends on, and checks that it never allows inline or evaluated code or every origin.


	const cspValStr = heaAllFun()[ 'content-security-policy' ] ?? ''; // What: Content-Security-Policy Value String. Why: Each directive is checked in the policy's own text. How: This reads the header, or an empty string if it's missing.


	expect( cspValStr ).toContain( "default-src 'self'" );     // What: Default Source Assertion. Why: Every resource type the policy doesn't name falls back to this. How: This checks the directive includes 'self'.
	expect( cspValStr ).toContain( "base-uri 'self'" );        // What: Base URI Assertion. Why: An injected base tag could point every relative address at another site. How: This checks the directive includes 'self'.
	expect( cspValStr ).toContain( "form-action 'self'" );     // What: Form Action Assertion. Why: An injected form could post a visitor's details elsewhere. How: This checks the directive includes 'self'.
	expect( cspValStr ).toContain( "frame-ancestors 'none'" ); // What: Frame Ancestors Assertion. Why: A site framing this app could trick visitors into clicks. How: This checks no page may frame it.
	expect( cspValStr ).toContain( "object-src 'none'" );      // What: Object Source Assertion. Why: Plugins can run code outside the policy. How: This checks none can load.
	expect( cspValStr ).not.toContain( 'unsafe-inline' );      // What: No Unsafe Inline Assertion. Why: Allowing inline script or style lets injected markup run. How: This checks the policy never allows it.
	expect( cspValStr ).not.toContain( 'unsafe-eval' );        // What: No Unsafe Eval Assertion. Why: Evaluated strings run as code. How: This checks the policy never allows it.
	expect( cspValStr ).not.toMatch( /(^|\s)\*(\s|;|$)/ );     // What: No Wildcard Assertion. Why: A bare * would let any origin load resources. How: This checks no directive allows every origin.


} );



test( 'the other hardening headers are set', () => { // What: Hardening Headers Test. Why: Each header closes a different gap: plain HTTP, sniffed file types, framing, referrer leaks, and unused browser features. How: This reads the headers, checks HSTS's age and subdomain flag and the nosniff and DENY values, and checks that a referrer policy and a permissions policy are set.


	const heaAllObj = heaAllFun();                                    // What: Headers All Object. Why: Each header is looked up by name. How: This reads the /* block of public/_headers.
	const hstValStr = heaAllObj[ 'strict-transport-security' ] ?? ''; // What: HTTP-Strict-Transport Value String. Why: Its age and subdomain flag are checked separately. How: This reads the header, or an empty string if it's missing.


	expect( Number( hstValStr.match( /max-age=(\d+)/ )?.[ 1 ] ?? 0 ) ).toBeGreaterThanOrEqual( 31536000 ); // What: HSTS Age Assertion. Why: Browsers should stay on HTTPS for at least a year once they've seen the app. How: This checks max-age is at least 31,536,000 seconds.
	expect( hstValStr ).toContain( 'includeSubDomains' );                                                  // What: HSTS Subdomains Assertion. Why: A plain HTTP subdomain could still be used against the app. How: This checks HSTS covers every subdomain.
	expect( heaAllObj[ 'x-content-type-options' ] ).toBe( 'nosniff' );                                     // What: No Sniff Assertion. Why: A browser guessing a file's type could run a text file as script. How: This checks it's told not to guess.
	expect( heaAllObj[ 'x-frame-options' ] ).toBe( 'DENY' );                                               // What: Frame Options Assertion. Why: Older browsers ignore frame-ancestors. How: This checks framing is refused the older way too.
	expect( heaAllObj[ 'referrer-policy' ] ).toBeTruthy();                                                 // What: Referrer Policy Assertion. Why: Without one, each browser's own default decides how much of the address other sites learn. How: This checks a policy is set.
	expect( heaAllObj[ 'permissions-policy' ] ).toBeTruthy();                                              // What: Permissions Policy Assertion. Why: Browser features the app doesn't use shouldn't be available to injected code. How: This checks a policy is set.
	expect( heaAllObj[ 'permissions-policy' ] ).toMatch( /(^|, )geolocation=\(self\)(,|$)/ );              // What: Geolocation Assertion. Why: Location sharing needs the position, but only for this app's own pages. How: This expects geolocation allowed to this origin alone.
	expect( heaAllObj[ 'permissions-policy' ] ).toMatch( /(^|, )screen-wake-lock=\(self\)(,|$)/ );         // What: Wake Lock Assertion. Why: Sharing keeps the screen on while the Map shows, and a policy turning the lock off blocked it, but only this app's own pages need it. How: This expects the wake lock allowed to this origin alone.
	expect( heaAllObj[ 'permissions-policy' ] ).toMatch( /(^|, )camera=\(\)(,|$)/ );                       // What: Camera Assertion. Why: A feature the app doesn't use stays off. How: This expects the camera turned off.


} );

test( 'the web app manifest is sent with its own content type', () => { // What: Manifest Type Test. Why: Netlify would send the manifest as a generic file, which some browsers refuse to install from. How: This reads public/_headers and checks the manifest's rule sets its type.


	expect( readFileSync( HEA_PAT_STR, 'utf8' ) ).toMatch( /^\/manifest\.webmanifest\n\tContent-Type: application\/manifest\+json$/m ); // What: Manifest Rule Assertion. Why: Netlify reads the path and its indented header together. How: This expects the rule's two lines.


} );



test( "the build's assets are kept for a year, and the well-known folder answers 404 ahead of the fallback", () => { // What: Caching And Well-Known Test. Why: Each asset's name changes with its contents, so a year's cache costs nothing and saves every repeat visit a fetch, and tools reading /.well-known/ would take the app's page for a broken file. How: This reads public/_headers for the assets' rule, and public/_redirects for the folder's 404 rule and its place before the fallback.


	const redLinArr = readFileSync( RED_PAT_STR, 'utf8' ).split( '\n' ); // What: Redirects Line Array. Why: The rules' order matters. How: This reads the file's lines.


	expect( readFileSync( HEA_PAT_STR, 'utf8' ) ).toMatch( /^\/assets\/\*\n\tCache-Control: public, max-age=31536000, immutable$/m );                                               // What: Asset Caching Assertion. Why: Netlify reads the path and its indented header together. How: This expects the rule's two lines.
	expect( redLinArr ).toContain( '/.well-known/*    /index.html   404' ); // What: Well-Known Assertion. Why: The folder's addresses should answer as missing. How: This expects the rule with its 404 status.
	expect( redLinArr.findIndex( ( linTexStr ) => linTexStr.startsWith( '/.well-known/' ) ) ).toBeLessThan( redLinArr.findIndex( ( linTexStr ) => linTexStr.startsWith( '/*' ) ) ); // What: Order Assertion. Why: Netlify takes the first rule that matches. How: This expects the folder's rule before the fallback.


} );



test( 'a build without a project keeps the policy strict and drops the sign-in passthrough', () => { // What: No Project Test. Why: The suite's own build, and any build missing its config, should open nothing beyond the app itself. How: This fills in both files for no project and checks the policy and the redirects.


	const cspValStr = heaAllFun()[ 'content-security-policy' ] ?? '';          // What: Content-Security-Policy Value String. Why: Its directives are checked. How: This reads it filled in for no project.
	const redTexStr = depRedFun( readFileSync( RED_PAT_STR, 'utf8' ), null ); // What: Redirects Text String. Why: The passthrough's line is checked. How: This fills in the redirects for no project.


	expect( cspValStr ).toContain( "connect-src 'self';" ); // What: Connect Assertion. Why: The app talks to no other origin. How: This expects only the app itself.
	expect( cspValStr ).toContain( "frame-src 'none';" );   // What: Frame Assertion. Why: Nothing is framed without sign-in. How: This expects frames refused.
	expect( cspValStr ).not.toContain( '%' );               // What: Filled Policy Assertion. Why: A placeholder left behind would break the policy. How: This expects none.
	expect( redTexStr ).not.toMatch( /^\/__\/auth/m );      // What: No Passthrough Assertion. Why: There's no project to pass sign-in through to. How: This expects no /__/auth/ rule.
	expect( redTexStr ).not.toContain( '%' );               // What: Filled Redirects Assertion. Why: A placeholder left behind would be served as a rule. How: This expects none.


} );



test( "a build's policy names exactly its own project, and sign-in passes through ahead of the fallback", () => { // What: Project Test. Why: Each environment should open only its own project's addresses, and the sign-in pages have to be passed through before the app's fallback catches them. How: This fills in both files for a stand-in project, with App Check on and off, and checks each.


	const appCspStr = heaAllFun( PRO_CON_OBJ )[ 'content-security-policy' ] ?? '';                            // What: App Check Policy String. Why: App Check opens reCAPTCHA. How: This reads the policy with it on.
	const offCspStr = heaAllFun( { ...PRO_CON_OBJ, appChkBoo : false } )[ 'content-security-policy' ] ?? ''; // What: Off Policy String. Why: Without App Check, reCAPTCHA stays shut. How: This reads the policy with it off.
	const redLinArr = depRedFun( readFileSync( RED_PAT_STR, 'utf8' ), PRO_CON_OBJ ).split( '\n' );           // What: Redirects Line Array. Why: The rules' order matters. How: This fills in the redirects and splits them into lines.


	expect( appCspStr ).toContain( 'https://us-central1-come-hang-live.cloudfunctions.net' );                       // What: Functions Assertion. Why: Callables go to the project's own functions. How: This expects its address.
	expect( appCspStr ).toContain( 'wss://come-hang-live-default-rtdb.firebaseio.com' );                            // What: Database Assertion. Why: Chat connects to the project's own database. How: This expects its address.
	expect( appCspStr ).toContain( "frame-src 'self' https://www.google.com/recaptcha/" );                          // What: App Check Frame Assertion. Why: Sign-in's page is the app's own, and reCAPTCHA frames Google's. How: This expects both.
	expect( appCspStr ).toContain( "script-src 'self' https://apis.google.com https://www.google.com/recaptcha/" ); // What: App Check Script Assertion. Why: Google sign-in's helper and reCAPTCHA's script are Google's. How: This expects both beside the app's.
	expect( appCspStr ).toMatch( /connect-src [^;]* https:\/\/www\.google\.com\/recaptcha\// );                     // What: App Check Connect Assertion. Why: reCAPTCHA reaches Google from the page. How: This expects its address in connect-src.
	expect( appCspStr ).not.toContain( 'firebaseapp.com' );                                                         // What: No Sign-In Domain Assertion. Why: Sign-in runs on the app's own domain. How: This expects Firebase's sign-in domain absent.
	expect( appCspStr ).not.toContain( '%' );                                                                       // What: Filled Policy Assertion. Why: A placeholder left behind would break the policy. How: This expects none.
	expect( offCspStr ).toContain( "frame-src 'self';" );                                                           // What: Off Frame Assertion. Why: Without App Check only sign-in's page is framed. How: This expects the app alone.
	expect( offCspStr ).toContain( "script-src 'self' https://apis.google.com;" );                                  // What: Off Script Assertion. Why: Google sign-in needs its helper whether or not App Check is on. How: This expects it alone beside the app's.
	expect( offCspStr ).not.toContain( 'recaptcha' );                                                               // What: Off reCAPTCHA Assertion. Why: Nothing loads reCAPTCHA without App Check. How: This expects it absent.
	expect( redLinArr ).toContain( '/__/auth/*    https://come-hang-live.firebaseapp.com/__/auth/:splat   200' );   // What: Passthrough Assertion. Why: Sign-in's pages come from the project. How: This expects the rule naming its domain.
	expect( redLinArr.findIndex( ( linTexStr ) => linTexStr.startsWith( '/__/auth/' ) ) ).toBeLessThan( redLinArr.findIndex( ( linTexStr ) => linTexStr.startsWith( '/*' ) ) ); // What: Order Assertion. Why: Netlify takes the first rule that matches, and the fallback matches everything. How: This expects the passthrough first.


} );



test( 'only a build marked to stay out of search asks search engines to skip every page', () => { // What: No Index Test. Why: The staging site mustn't show up in search beside the real one, while the real site must. How: This fills in the headers for a stand-in project with the setting on and off, and checks the robots header and that the policy is unchanged.


	const offAllObj = heaAllFun( PRO_CON_OBJ );       // What: Off All Object. Why: The real site's build sets nothing. How: This reads its headers.
	const onnAllObj = heaAllFun( PRO_CON_OBJ, true ); // What: On All Object. Why: The staging site's build asks to stay out of search. How: This reads its headers.


	expect( onnAllObj[ 'x-robots-tag' ] ).toBe( 'noindex' );                                         // What: No Index Assertion. Why: Search engines skip a page sent noindex. How: This expects the header.
	expect( offAllObj[ 'x-robots-tag' ] ).toBeUndefined();                                           // What: Indexed Assertion. Why: The real site belongs in search. How: This expects no robots header.
	expect( onnAllObj[ 'content-security-policy' ] ).toBe( offAllObj[ 'content-security-policy' ] ); // What: Same Policy Assertion. Why: Staying out of search changes nothing else. How: This expects the same policy either way.


} );



test( 'a build reads its project from its config and refuses an incomplete one', () => { // What: Config Test. Why: A deploy with a broken config should fail the build rather than ship a broken policy. How: This reads no config, a full one, and one missing its database, checking each.


	expect( depConFun( undefined, undefined ) ).toBeNull(); // What: No Config Assertion. Why: A build without a project keeps the strict files. How: This expects null.

	expect( depConFun( JSON.stringify( { databaseURL : PRO_CON_OBJ.datUrlStr, projectId : PRO_CON_OBJ.proIdeStr } ), 'key' ) ).toEqual( PRO_CON_OBJ ); // What: Full Config Assertion. Why: The project, its database, and App Check's key are all read. How: This expects the stand-in project.

	expect( () => depConFun( JSON.stringify( { projectId : 'come-hang-live' } ), undefined ) ).toThrow( 'needs a projectId and a databaseURL' ); // What: Incomplete Config Assertion. Why: A config missing its database would build a broken policy. How: This expects the build to fail.


} );

// #endregion Headers Checks



// #region Build Checks

test( 'the built app holds no secrets', () => { // What: Secret Search Test. Why: Anything in the build ships to every visitor, so a key there is public. How: This searches every built text file for each secret pattern and checks that no file matches any.


	const proLisArr : string[] = []; // What: Problem List Array. Why: Every match is reported at once. How: This collects one entry per match.


	for ( const filEntObj of readdirSync( DIS_DIR_STR, { recursive : true, withFileTypes : true } ) ) { // What: Built Entry Loop. Why: Every built file could hold a secret. How: This walks every file and folder in the build.


		if ( !filEntObj.isFile() || BIN_EXT_REG.test( filEntObj.name ) ) continue; // What: Text File Guard. Why: Folders, images, and fonts hold no text to search. How: This skips folders and files with a binary extension.



		const filPatStr = join( filEntObj.parentPath, filEntObj.name ); // What: File Path String. Why: The file is read, and reported, by its path. How: This joins the entry's folder and name.
		const filTexStr = readFileSync( filPatStr, 'utf8' );            // What: File Text String. Why: Each pattern is searched in the file's text. How: This reads the built file.


		for ( const secPatReg of SEC_PAT_ARR ) if ( secPatReg.test( filTexStr ) ) proLisArr.push( `${ relative( DIS_DIR_STR, filPatStr ) } matches ${ secPatReg }` ); // What: Pattern Loop. Why: Each kind of secret is searched for. How: This records the file, relative to the build, and the pattern for every match.


	}



	expect( proLisArr ).toEqual( [] ); // What: No Secrets Assertion. Why: The build should hold none. How: This checks the list stayed empty.


} );



test( 'the built app holds none of the development tools', () => { // What: Development Tools Test. Why: The member switcher acts as other people and resets them, which no visitor should reach. How: This searches every built text file but the source maps for the tools' own text and checks that no file holds any.


	const proLisArr : string[] = []; // What: Problem List Array. Why: Every match is reported at once. How: This collects one entry per match.


	for ( const filEntObj of readdirSync( DIS_DIR_STR, { recursive : true, withFileTypes : true } ) ) { // What: Built Entry Loop. Why: Any built file could hold the tools. How: This walks every file and folder in the build.


		if ( !filEntObj.isFile() || BIN_EXT_REG.test( filEntObj.name ) || filEntObj.name.endsWith( '.map' ) ) continue; // What: Text File Guard. Why: Folders, images, and fonts hold no text to search, and a source map holds the source of every module a script was built from, the tools' unused parts included, as text that never runs. How: This skips folders, files with a binary extension, and source maps.



		const filPatStr = join( filEntObj.parentPath, filEntObj.name ); // What: File Path String. Why: The file is read, and reported, by its path. How: This joins the entry's folder and name.
		const filTexStr = readFileSync( filPatStr, 'utf8' );            // What: File Text String. Why: Each marker is searched in the file's text. How: This reads the built file.


		for ( const devMarStr of DEV_MAR_ARR ) if ( filTexStr.includes( devMarStr ) ) proLisArr.push( `${ relative( DIS_DIR_STR, filPatStr ) } holds "${ devMarStr }"` ); // What: Marker Loop. Why: Each part of the tools is searched for. How: This records the file and the marker it holds.


	}



	expect( proLisArr ).toEqual( [] ); // What: No Tools Assertion. Why: The build should hold none of the tools. How: This checks the list stayed empty.


} );



for ( const audDirObj of AUD_DIR_ARR ) { // What: Audit Loop. Why: Each package folder is audited on its own. How: This declares one audit test per folder.


	test( `the shipped dependencies of the ${ audDirObj.labStr } have no high or critical advisory`, () => { // What: Dependency Audit Test. Why: A known hole in a library the app or the Cloud Functions ship reaches every visitor or the data itself. How: This runs npm audit on one folder's production dependencies and checks the high and critical counts.


		let audTexStr = ''; // What: Audit Text String. Why: npm reports its findings as JSON on standard output, even when it exits with an error for finding some. How: This holds that output.



		try { // What: Audit Run Attempt. Why: npm audit exits with an error whenever it finds an advisory, which would otherwise end the test. How: This runs it and keeps its JSON output when it succeeds.


			audTexStr = execFileSync( 'npm', [ 'audit', '--omit=dev', '--json' ], { cwd : audDirObj.dirStr, encoding : 'utf8' } ); // What: Audit Run Assignment. Why: The advisories come from npm's registry. How: This runs npm audit on the folder's production dependencies.


		}

		catch ( errCatObj ) { // What: Audit Failure Catch. Why: A run that found advisories still prints its JSON report. How: This reads the output the thrown error carries.


			audTexStr = String( ( errCatObj as { stdout? : string } ).stdout ?? '' ); // What: Failed Audit Output Assignment. Why: npm audit exits with an error when it finds advisories, and still prints them. How: This keeps the output the error carries. // What: Type Assertion Note. Why: A failed execFileSync throws an error carrying the command's output. How: The as reads its stdout field.


		}



		const audDatObj = JSON.parse( audTexStr || '{}' ) as { metadata? : { vulnerabilities? : Record< string, number > } }; // What: Audit Data Object. Why: The counts are read by severity. How: This parses npm's JSON, or an empty object when there was no output. // What: Type Assertion Note. Why: JSON.parse returns any. How: The as names only the fields read.
		const vulCouObj = audDatObj.metadata?.vulnerabilities;                                                                // What: Vulnerability Count Object. Why: Only a real report has counts. How: This reads them, or undefined when npm couldn't reach its registry.


		test.skip( !vulCouObj, 'npm audit could not reach the registry, so the dependencies went unchecked.' ); // What: Offline Skip. Why: Without a report there's nothing to check, and passing would hide that. How: This skips the test with a message saying why.



		expect( vulCouObj!.high + vulCouObj!.critical ).toBe( 0 ); // What: No Severe Advisory Assertion. Why: A high or critical advisory needs fixing before the app ships. How: This checks there are none. // What: Non-Null Note. Why: The skip above ends the test when the counts are missing. How: The ! says they're present here.


	} );


}

// #endregion Build Checks

// #endregion Module Init


