/**
 * Runs in <head> before first paint. Two jobs:
 *
 * - `html.js`: the intro overlay is hidden by default in CSS and only shown
 *   once this class exists, so without JavaScript the page is simply there.
 * - `html[data-intro="skip"]`: the intro plays on every full load of the
 *   landing (a visit or a refresh), and nowhere else. /pricing and /stack
 *   never show it, nor does arriving at the landing from them, since that is
 *   a client-side navigation and this script doesn't run again. A landing URL
 *   with a hash (#work, an old /work link redirected) skips it, as the
 *   curtains would open on the middle of the page, and so does a shared
 *   project link (?project=<slug>), which should open straight onto that
 *   project.
 * - When the intro plays, the browser is told not to restore the old scroll
 *   position (a refresh halfway down would open the curtains mid-page), so
 *   the landing starts at the top. ScrollTrigger keeps it that way on the
 *   landing after load.
 *
 * Kept as a string because it is inlined as-is; it must stay tiny.
 */
export const BOOT_SCRIPT = `(function(){var d=document.documentElement;d.classList.add("js");var p=location.pathname.replace(/\\/+$/,"");if(location.hash||/[?&]project=/.test(location.search)||(p!==""&&p!=="/ar"))d.setAttribute("data-intro","skip");else history.scrollRestoration="manual"})()`
