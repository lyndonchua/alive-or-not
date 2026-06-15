# Still Here — English check-in safety app

A clean English version inspired by the solo-living check-in idea: tap once a day to confirm you are okay, store emergency contact details, and generate ready-made alert email/SMS messages when the alert threshold is reached.

## Run locally
```bash
npm install
npm run start
```

## Deploy to Vercel
Push the folder to GitHub, import it in Vercel, and use:
- Build command: `npm run build`
- Output directory: `dist`

## Important limitation
This static version stores data on the user’s device using localStorage. It can prepare emergency email/SMS messages, but it cannot automatically send alerts when the phone is off or the app is never opened. For true automatic alerts, connect Firebase/Firestore + a scheduled backend email service such as Resend, SendGrid, or Firebase Cloud Functions.
