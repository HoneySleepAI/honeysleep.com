# Legal pages

The same canonical documents serve the public website and app WebViews. Do not
create app-specific copies of the legal text.

## Public website

- `/privacy-policy.html`
- `/user-agreement.html`

These include the shared navigation, policy table of contents, language switch,
footer, and support widget. The footer links use these canonical paths.

## App WebView

- `/privacy-policy.html?embed=1`
- `/user-agreement.html?embed=1`

The `embed=1` parameter hides the website chrome and removes the table of
contents, language button, and support widget. The document title, effective
date, and body remain. Only the content controller runs; website navigation and
chat controllers are not loaded.

Use an explicit locale when opening from the app. Do not pass the app's locale
through browser storage.

- `/privacy-policy.html?embed=1&lang=zh-CN`
- `/user-agreement.html?embed=1&lang=zh-CN`

The app should apply the user's selected language, open links to the other legal
document in the same WebView, and handle external or support links according to
its native navigation policy. Links between the two legal documents preserve
`embed=1` and `lang`.

Both language versions live in the same HTML document. Update them together
when legal content or its effective date changes.
