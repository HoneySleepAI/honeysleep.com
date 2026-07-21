# Landing page restore checkpoint

This folder contains the landing page immediately before the cinematic redesign started on 2026-07-16.

To restore the page markup:

```powershell
Copy-Item -LiteralPath .\backups\landing-page-2026-07-16-before-cinematic\index.html -Destination .\index.html -Force
```

The redesign is isolated in `landing.css`, so restoring the saved `index.html` removes its stylesheet link. You may then delete `landing.css`.

The saved `styles.css` is an additional full checkpoint. Restore it only if you also want to return the shared site stylesheet to the exact state captured here:

```powershell
Copy-Item -LiteralPath .\backups\landing-page-2026-07-16-before-cinematic\styles.css -Destination .\styles.css -Force
```

