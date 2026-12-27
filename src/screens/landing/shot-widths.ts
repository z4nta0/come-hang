



/**
 * shot-widths.ts = Landing Shot Widths
 *
 * @summary
 * The widths, in pixels, that each landing page screenshot is saved at, from
 * the smallest copy to the full capture. It imports nothing, so the
 * screenshot script, which runs outside the app's build, reads the same list
 * as the page that offers the copies.
 *
 * @author z4nta0 <https://github.com/z4nta0>
 *
*/



const SHO_WID_ARR = [ 280, 330, 420, 585 ] as const; // What: Shot Width Array. Why: A phone shows the screenshots about 138px to 183px wide, so it needs far less than the full capture unless its screen is dense, and PageSpeed's test phone, at 1.75 pixels per point, needs about 242px to 320px. How: This lists a copy for that test phone's hero and route, one for a dense phone's, and the full 585px capture, a 390-point phone at 1.5x, last. // What: Type Assertion Note. Why: The widths are fixed. How: The as const keeps them literal.



export { SHO_WID_ARR }; // What: Named Export. Why: The screenshot script and the page's shots module both read the list. How: This exports it.


