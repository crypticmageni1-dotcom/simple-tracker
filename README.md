# M-TRACKER

Offline-first vanilla JS PWA for GitHub Pages.

## Demo login
OTP: `1234`

## Files
- index.html
- farmers.html
- manifest.json
- sw.js
- css/style.css
- js/auth.js
- js/app.js
- js/autopilot.js

## Deploy
Upload the contents of this folder to the GitHub Pages repository root. Open `index.html` through GitHub Pages, not as a `file://` URL, because service workers require HTTP(S).

## Important
Loan income is treated as debt rather than revenue. When a Loan is recorded, M-TRACKER asks whether to keep a continuous repayment reminder on or turn it off. The reminder repeats when the user opens/unlocks the app until turned off.

Real SMS OTP, M-Pesa Daraja, marketplace escrow, cross-device sync, and global anonymous analytics require a backend. This frontend keeps those integration boundaries local and does not expose provider secrets.

## Smart Vault
- One transaction can be deleted from **PESA YANGU LEO → See Details → Delete**; it moves to the local Vault.
- **Delete today's data** moves all of today's transactions to the local Vault.
- At **12:00 AM Nairobi time**, the active day rolls into the Vault and the new day starts clean.
- The Vault is protected by the same 4-digit M-TRACKER PIN.
- Vault memory starts at **14 days**. When the Vault retention period ends, those records are erased from the device.
- Each **KSh 19** upgrade is designed to add **7 days**. This offline build shows the upgrade action but does not process the KSh 19 payment; real M-Pesa payment verification requires a backend connection.
- **Add transaction** on PESA YANGU LEO opens the normal money entry screen for end-of-day corrections.
