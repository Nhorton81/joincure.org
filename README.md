# joincure.org

Website for CURE, the Coalition for Unlocking Recovery Evidence. Plain static HTML, no build step.
Currently a private mockup: every page is `noindex` and `robots.txt` blocks crawlers.

## Before launch

- **Forms.** Set up `apps-script/Code.gs` (steps at the top of that file), then paste the web
  app URL into `CURE_FORM_ENDPOINT` at the top of `js/site.js`. Until then the forms run in
  mockup mode and save nothing.
- **PayPal.** `donate.html` uses the She Thrives button as a placeholder. Swap in CURE's own
  `hosted_button_id` and delete the mockup note.
- **Jessica's story.** `jessica.html` is drafted from her interviews; she should approve it.
- **Go public.** Remove the mockup banner and the `noindex` tag from each page, replace
  `robots.txt`, and add a `CNAME` file containing `joincure.org`.

Photos of Jessica: Hannah Altman for The New York Times.
