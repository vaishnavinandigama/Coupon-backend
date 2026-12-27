# Coupon Marketplace

Buy and sell unused coupons, with search by meaning and auto-fill from screenshots.

**Live demo:** https://coupon-frontend-one.vercel.app (payments are in Razorpay **test mode**; do not enter real card or bank details)

**Code:** [frontend](https://github.com/vaishnavinandigama/Coupon-frontend) · [backend](https://github.com/vaishnavinandigama/Coupon-backend)

## Features
- **Smart search:** "food under 200 expiring this week" becomes price, category and date filters (rules), and the remaining words are matched by meaning (all-MiniLM-L6-v2, running in Node).
- **Screenshot auto-fill:** OCR (Tesseract.js) plus rules fill the listing form; the seller checks it before submitting.
- **Test payments:** the coupon is held for 10 minutes, the server verifies Razorpay's signature before showing the code, and closing the payment window releases it.
- **Safety:** codes and screenshots are hidden from shoppers, expired coupons cannot be bought, duplicate codes are rejected and new listings need admin approval.

## Stack
React, Vite, Tailwind CSS · Node, Express, MongoDB · Cloudinary · Razorpay · Vercel and Render

## Search results
20 hand-written searches against 4 sample coupons, run on a laptop with a score cut-off of 0.27 or 0.30.

| Method | Correct |
|---|---|
| Word matching | 11/20 |
| Meaning search | 19/20 |

The miss: "laptop" returned a shoe coupon. The set is small, self-written, and overlaps with searches used to choose the cut-off, so treat it as a sanity check.

## Run locally
Backend `.env`: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` (test keys only)

Frontend `.env`: `VITE_API_URL=http://localhost:5000/api`

```
npm install
npm run dev
```
Run these in both folders.

## Known limitations
- No payment webhook: if the browser closes right after paying, the purchase is not recorded.
- No refunds or seller payouts, so it is not ready for real money.
- A seller could still use a code after selling it.
- Auto-fill recognises a fixed list of brands and has only been tested on a simple, clean image.
- Admin approval has no screen yet; it is done through the API or database.
