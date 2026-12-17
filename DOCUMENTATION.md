# Rising Roots — Complete User & Admin Guidebook

Welcome to **Rising Roots**. This handbook explains every feature, button, form, and rule on the website in simple, everyday language so both **Members / Visitors** and the **Admin / Desk Team** know exactly how to use the platform.

> **Tip:** This full directory is also built directly into the website at **`/guide`** (no login required for the Member & Visitor Guide) and inside the **☰ Hamburger Menu &rarr; Guidebook & Help** (`/dashboard/guide`) once logged in (Admins also unlock the **Admin Operations Manual** tab and **Print / Save as PDF**).

---

## PART 1: Member & Visitor Guide

### 1. Exploring the Website Without Registering
Anyone can visit these public pages before creating an account:
- **Homepage (`/`):** View live crypto & forex prices, switch tabs in the interactive preview card (*Live Markets*, *Option Chain*, *Recent Wins*), test the **`ROOTS20` (20% OFF)** toggle in Pricing, and click any Founder card to read their bio.
- **Public Guidebook (`/guide`):** Read this complete user guide and search any topic.
- **Track Record (`/history`):** Inspect closed trades, win rate, Risk-to-Reward ratios, and uploaded broker profit screenshots (click any screenshot thumbnail to view it full-size).
- **About Us (`/about`) & Privacy Policy (`/privacy`):** Learn about Co-Founders **Devendra Singh Rajput** and **Anil Daksh**, desk principles, and FIU-IND KYC data protection.
- **Query Desk (`/contact`):** Send any question using Name, Email, Phone/WhatsApp, and Message. You immediately get an email confirmation and a reply from our team within ~2 hours.

### 2. Creating Your Account & Uploading KYC ID Proof
1. Click **Get Started** on the homepage (`/login?mode=signup`).
2. Enter your **Full Name**, **Phone / WhatsApp**, **City/State**, **Email Address**, and **Password** (minimum 6 characters).
3. Under **Government ID Proof (KYC)**:
   - Choose your ID type (`PAN Card`, `Aadhaar Card`, `Passport`, `Driving License`, or `Voter ID`).
   - Type the exact ID number.
   - Upload a clear **Front Photo / Scan** (`PNG`, `JPG`, `WEBP`, or `PDF`, **max 8 MB**).
   - For `Aadhaar Card` or `Driving License`, you can also attach the **Back Side (Optional)**.
4. Click **Create Account**. You are signed in immediately and receive a **Welcome & KYC Documents Received** email from `risingroots.desk@gmail.com` *(check Spam/Promotions once if it is your first email from us)*.

### 3. Signing In, Changing Password & Forgot Password (OTP)
- **Sign In (`/login`):** Enter your registered email and password. Incorrect emails or passwords show `Invalid email or password.`
- **Forgot Password?**
  1. Click **`Forgot password?`** above the Password input box.
  2. Enter your registered email and click **Send 6-Digit Reset Code**.
  3. Copy the **6-digit code** from your email (valid for **15 minutes**).
  4. Enter the code + your new password (min 6 chars) and click **Reset Password & Continue**.
- **Change Password While Logged In:** Click your **name/initials at top-right** (Profile) &rarr; **Security & Account Password** &rarr; enter Current Password & New Password &rarr; click **Update Password**.

### 4. Navigating the Dashboard (`☰` Hamburger Menu)
- **Top-Left `☰` Button:** Opens/closes the left navigation drawer cleanly without crowding the screen. Press `Esc`, click `✕`, click outside, or select any page to close it.
- **Top Search Bar:** Type a symbol (e.g., `BTC`, `RELIANCE`) to jump straight to your **Trade Journal** filtered by that symbol.
- **Top-Right Avatar / Name:** Opens your **Profile** (`/dashboard/profile`).
- **Top-Right Logout:** Safely clears your session.

### 5. Understanding KYC Status (`Pending`, `Verified`, `Rejected`)
- **⏳ Pending Review:** Your ID is in the compliance queue. You can still browse live charts and portal pages.
- **✓ Verified:** Your identity has been approved. You receive an approval email and a green badge on your Portal and Profile.
- **✕ Rejected (Action Required):**
  - You receive an email with the exact rejection reason, AND see a red alert box on your Dashboard (`My Subscription`).
  - Click **`Re-upload KYC Document →`** (or open top-right **Profile &rarr; Government ID & KYC Verification**), correct your ID number or upload clearer Front/Back photos (max 8 MB), and click **`Re-submit KYC Documents →`**. Your status resets to `Pending Review` and alerts the admin.

### 6. Inside Trading & Analysis Pages
- **My Subscription (`/dashboard`):** Live market session status, KYC banner, current plan tier, quick links, and latest VIP signals.
- **Trading Terminal (`/dashboard/terminal`):** Live 24/7 charts across Crypto (`BTC`, `ETH`, `SOL`), Commodities (`Gold`, `Silver`), Forex, `NIFTY 50`, and `SENSEX`.
- **Option Chain (`/dashboard/options`):** Live `BTC` and `ETH` Delta Exchange option chains with Calls vs Puts, IV%, Greeks (`Delta/Theta/Gamma`), Open Interest, Put-Call Ratio (`PCR`), and Max Pain strike.
- **VIP Signals Room (`/dashboard/signals`):** Real-time trade ideas posted by the desk (Entry, Target, Stop-Loss, Rationale).
- **Track Record & History (`/dashboard/history`):** Public desk ledger with uploaded broker proof screenshots.
- **Trade Journal (`/dashboard/trades`) & Portfolio (`/dashboard/portfolio`):** Log your personal trades, close trades to compute P&L, and compare your performance against community stats.
- **AI Insights (`/dashboard/ai`):** Built-in market Q&A and setup risk assistant.

### 7. Choosing a Plan & Requesting Activation
1. Open **☰ &rarr; Pricing Plans** (or click **Upgrade / Renew Plan** on your Dashboard).
2. Choose **Starter (`$29/mo`)**, **Full Signals & Option Desk (`$79/mo`)**, or **Institutional VIP (`$199/mo`)**.
3. Apply promo code **`ROOTS20`** for **20% off** (or `ROOTS50` if issued).
4. Enter Name, Phone / WhatsApp, Email, and preferred payment method, then click **Request Plan Activation**.
5. You receive a confirmation email, and our team contacts you with the official payment link and activates your plan once paid.

---

## PART 2: Admin Operations Manual

### 1. Admin Login & Security
- Only the dedicated **`ADMIN_EMAIL`** (`risingroots.desk@gmail.com`) is granted Admin Console access. All public signups are locked to standard `user` accounts.
- Change your Admin password anytime via top-right **Profile &rarr; Security & Account Password**.

### 2. Reviewing Member KYC & Managing Members (`☰ → Members`)
1. Search by name, email, plan, or ID number, or filter by Status / KYC Status.
2. Click a member's **KYC Proof** action to open the full-resolution Front & Back ID viewer.
3. Click **Approve** (sends *"KYC Verification Approved"* email automatically) **or** click **Reject**, type a clear reason (e.g., *"PAN photo blurry / corner cropped"*), and submit (emails the exact reason and enables the member's re-upload form).
4. Approve/reject landing-page **Pending Join Requests**, message members on WhatsApp, toggle `Active`/`Expired`, or click **+ Add Member** in the header.

### 3. Handling Queries & Billing Requests (`☰ → Queries & Inbox`)
- All Contact Us messages, About Desk inquiries, and Plan Activation requests (`CheckoutModal`) trigger an instant `[Desk Alert]` email to `risingroots.desk@gmail.com` and appear here.
- Filter by `New`, `Contacted`, or `Resolved`.
- Click any inquiry to inspect details, click **WhatsApp ↗** to message them, save private **Desk Notes**, or type a response in **Reply via Dedicated Desk Email** and click **Send Email Reply →** (emails the user from `risingroots.desk@gmail.com` and logs the reply).

### 4. Publishing VIP Signals (`☰ → VIP Signals Room`)
- Enter Signal Title, Asset, Direction (`LONG`/`SHORT`), Entry, Target, Stop-Loss, Category, Rationale, and optional Pin toggle. Published signals appear live for all members.

### 5. Uploading Closed Trades & Profit Screenshots (`☰ → Track Record & History`)
- Click **+ Log Closed Trade**, enter trade entry/exit metrics, return %, P&L, R:R, and attach a broker screenshot (`PNG`/`JPG`/`WEBP`, max 10 MB). Saved trades appear immediately on `/history` and in the Homepage **Recent Wins** tab.

### 6. Activating & Renewing Plans (`☰ → Subscriptions`)
- After confirming payment from a buyer, open **☰ → Subscriptions**, select the member, choose plan + days (`30`, `90`, `365`, etc.), and click **Renew / Activate**. Overdue subscriptions expire automatically via the daily check.

### 7. Automated Email System (`risingroots.desk@gmail.com`)
- All automated emails dispatch over HTTPS (`EMAIL_WEBHOOK_URL` via Google Apps Script on `port 443`) so they work cleanly on Render Free Tier:
  - Welcome + Admin Registration Alert
  - KYC Resubmission Alert to Admin
  - KYC Approval / Rejection Reason to User
  - Query / Plan Activation Receipt to User + Alert to Admin
  - Branded Admin Reply from Queries & Inbox
  - 6-Digit Forgot Password OTP (15-min expiry)
- Check `risingroots.desk@gmail.com → Sent` anytime to inspect outgoing copies.
