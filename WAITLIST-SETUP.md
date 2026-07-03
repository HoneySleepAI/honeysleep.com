# Google Sheets Waitlist Setup

## Step 1 — Create the Sheet
1. Go to **sheets.new**
2. In A1 type `Email`, in B1 type `Timestamp`

## Step 2 — Deploy the Script
1. In the Sheet: **Extensions → Apps Script**  ← MUST create from the Sheet!
2. Delete any default code, paste the script below
3. Click **Deploy → New deployment**
4. ⚙️ gear icon → **Web app**
5. Execute as: **Me** / Who has access: **Anyone**
6. Click **Deploy** → authorize → copy the URL ending in `/exec`
7. Paste the URL into `index.html` line 57

**⚠️ After any code change, you MUST "Deploy → New deployment" again.**

## Step 3 — Test it
Open this URL in your browser (replace with your actual URL):
`https://script.google.com/macros/s/YOUR_ID/exec?email=test@example.com`

Then refresh your Sheet — you should see `test@example.com` in row 2.

## The Script (paste into Apps Script)
```js
function doGet(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const email = e.parameter.email;
  if (email) {
    sheet.appendRow([email, new Date().toISOString()]);
  }
  return ContentService.createTextOutput("ok");
}
```

## Troubleshooting
- **"Script not found" when opening the test URL**: You didn't deploy as Web App. Redo Step 2.
- **Test URL works but site doesn't**: Check the URL in index.html matches exactly.
- **Nothing in Sheet after test URL works**: The script might not be bound. Make sure you created it via Extensions → Apps Script inside the Sheet, not from script.google.com.
