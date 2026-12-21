VishRise GitHub Pages deployment
1. Create a PUBLIC GitHub repository named vishrise-app.
2. Upload the CONTENTS of this folder (index.html, app.js, styles.css, manifest.json, sw.js, icon.svg and any assets folders) to the repository root.
3. In repository Settings > Pages, set Source to Deploy from a branch, choose main and /(root), then Save.
4. Wait for the Pages deployment. Your URL will be https://YOUR-USERNAME.github.io/vishrise-app/
5. Open that URL once and confirm the VishRise app loads.
6. Use PWABuilder at https://www.pwabuilder.com/ to enter the URL and follow its Android package flow.
Notes: This publishes the static frontend publicly. LocalStorage data remains on each device and is not synced. Reliable push reminders and MySQL/Spring Boot sync are not included in this static deployment.
