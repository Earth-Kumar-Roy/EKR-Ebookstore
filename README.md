# EKR e-Book Store

> **Main Motto:** Successful Working Payment Integration

A live, production e-commerce storefront for purchasing digital study and reference eBooks—actively running with verified purchases.

🌐 **Live Storefront:** [https://sites.google.com/view/ekr-bookstore](https://sites.google.com/view/ekr-bookstore)

---

## Overview

**EKR e-Book Store** is a streamlined, login-free digital bookstore designed purely for frictionless eBook purchasing. Buyers do not need to create an account or log in—users simply select their books, complete a single payment, and receive direct PDF download links straight to their email inbox.

### What Improved: Previous vs. Present Version

| Feature | Previous Version | Present Version |
| :--- | :--- | :--- |
| **Multi-Book Checkout** | Buying 5 books required **5 separate transactions** | All **5 books can be bought at once** in a single unified payment |
| **Account Requirement** | No login required | No login page or user account storage — select books & pay directly |
| **Order Fulfillment** | Manual/delayed handling | Automated **instant email delivery** with direct download links upon payment verification |

---

## System Architecture

```text
[ Google Sites Storefront ]  ──▶  Embedded React + TypeScript Frontend (Vercel)
                                           │
                                           ▼  (Unified Multi-Book Cart)
                                  [ /api/create-order ]
                                           │
                                           ▼
                              [ Razorpay Payment Gateway ]
                                           │
                                           ▼  (HMAC-SHA256 Verification)
                                 [ /api/verify-payment ]
                                           │
                                           ▼
                            [ Google Apps Script Webhook ]
                                 ├──▶ Logs order to Google Sheets (Transactions)
                                 └──▶ Emails direct PDF download links to buyer
```

1. **Storefront UI (React + Vite + Tailwind CSS):** Section-wise book catalog (`JEE/NEET`, `Engineering`, `Trading & Markets`, `Sample / ₹1`) with a multi-book bag drawer and interactive detail modals.
2. **Serverless Payment API (Vercel Functions):**
   - `api/create-order.ts` calculates exact server-side totals for all selected books and initializes a single Razorpay order.
   - `api/verify-payment.ts` verifies the Razorpay `HMAC-SHA256` signature before triggering fulfillment.
3. **Automated Email Fulfillment (Google Apps Script):** Upon verified payment, logs the transaction to Google Sheets and dispatches an email containing direct PDF download buttons to the buyer.

---

## Connect & Contact

| Platform | Link |
| :--- | :--- |
| 💼 **LinkedIn** | [https://www.linkedin.com/in/earth-kumar-roy/](https://www.linkedin.com/in/earth-kumar-roy/) |
| 🐦 **X / Twitter** | [https://x.com/Earth_Kumar_Roy](https://x.com/Earth_Kumar_Roy) |
| 👤 **GitHub** | [https://github.com/Earth-Kumar-Roy](https://github.com/Earth-Kumar-Roy) |
| 💬 **Leave a Message** | [https://sites.google.com/view/ekr1/leave-a-message](https://sites.google.com/view/ekr1/leave-a-message) |

[LinkedIn](https://www.linkedin.com/in/earth-kumar-roy/) · [X](https://x.com/Earth_Kumar_Roy) · [GitHub](https://github.com/Earth-Kumar-Roy) · [Leave a Message](https://sites.google.com/view/ekr1/leave-a-message)

---

## 🙏 Acknowledgement

- **Razorpay** for payment gateway infrastructure.
- **Vercel** for frontend hosting and serverless API execution.
- **Google Workspace (Sites, Apps Script, Drive & Sheets)** for storefront embedding, automated email delivery, and transaction logging.
- Every reader and buyer supporting **EKR e-Book Store**.
