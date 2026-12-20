# Christmas Blessings Card Maker (Razorpay)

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
4. Open `.env` and replace the example values with your Razorpay TEST keys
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

The Razorpay.me link on the page is a separate payment page. Payments made
there are not automatically verified by this app and do not unlock a card.
