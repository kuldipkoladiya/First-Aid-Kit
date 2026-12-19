# CareGuard Pro First Aid Kit — Full-Stack Next.js Storefront

Single-product (no variants) e-commerce storefront with **Single & Multi-Quantity Discounts**, **built-in Razorpay Backend APIs**, **Direct WhatsApp Ordering**, **Automated Email Notifications**, and a **Bulk / Corporate Order Email Inquiry UI**.

## Project Structure

- `src/app/page.tsx` — Landing page (hero gallery, quantity selector, savings tiers, 50-piece contents, reviews, bulk order UI, FAQ, policy modals)
- `src/components/OrderModal.tsx` — Checkout modal supporting **Razorpay Online**, **WhatsApp Direct Order**, and **Cash on Delivery (COD)**
- `src/components/BulkOrderSection.tsx` — Dedicated Bulk / Institutional Order UI that sends direct quote emails to admin & customer acknowledgement
- `src/lib/product.ts` — Single source of truth for pricing, quantity tier discounts, WhatsApp message builders, and kit contents
- `src/lib/email-utils.ts` — Nodemailer SMTP transporter & HTML email templates (orders + bulk inquiries)
- `src/lib/receipt.ts` — Client-side PDF invoice generator (`jspdf`)

### Built-in Backend API Routes

- `POST /api/razorpay/create-order` — Creates a Razorpay order with **server-side price calculation** based on quantity
- `POST /api/razorpay/verify-payment` — Verifies HMAC-SHA256 signature and dispatches admin + customer emails
- `POST /api/razorpay/webhook` — Handles `payment.captured` / `order.paid` webhook events with optional signature verification
- `POST /api/send-email` — Dispatches order emails for COD & WhatsApp direct orders
- `POST /api/bulk-order` — Validates & emails bulk inquiry quotes directly to `ADMIN_EMAIL` + acknowledgement to buyer

## Setup

1. Fill in your credentials in `.env.local` (template in `.env.local.example`).
2. Install dependencies: `npm install`
3. Run development server: `npm run dev`
4. Open `http://localhost:3000`
