# Christmas Poster Maker (Razorpay)

## Setup
1. Install Node.js (v18+): https://nodejs.org
2. Open PowerShell in this folder and install dependencies:
   ```powershell
   npm install
   ```
3. Create your local environment file:
   ```powershell
   Copy-Item .env.example .env
   ```
4. Open `.env` and replace the placeholders with your Razorpay TEST keys
   (Razorpay Dashboard -> Test Mode -> Settings -> API Keys).
5. Start the server:
   ```powershell
   npm start
   ```
6. Open http://localhost:3000

## Test payment
In test mode, choose UPI and use the test UPI ID `success@razorpay`
(or any Razorpay test card). No real money moves.

## Going live
Finish KYC in the Razorpay dashboard, generate LIVE keys,
and put them in `.env` (or your hosting provider's environment settings).
Never commit `.env` or share the Key Secret.

If the earlier `.env.example` containing real-looking keys was pushed to GitHub,
rotate those keys in Razorpay before using the deployment.

## Deploy to Netlify
1. Connect the GitHub repository to Netlify. The included `netlify.toml`
   configures `npm run build`, publishes `dist`, and deploys the payment functions.
2. In Netlify, open **Site configuration -> Environment variables** and add
   `RZP_KEY_ID` and `RZP_KEY_SECRET`. Existing Netlify variables named `key_id`
   and `key_secret` are also supported. Use Razorpay TEST credentials while testing.
3. Trigger a new deploy after adding the variables. Use LIVE credentials only
   when you are ready to accept real payments.

The local Express server and Netlify Functions use the same server-side payment
logic. Never put the Razorpay Key Secret in `index.html` or commit it to Git.
