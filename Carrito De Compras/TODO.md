# TODO for Payment Gateway Implementation

## Overview
Adding a simulated payment gateway for the shopping cart. Includes a payment page with form validation, cart summary, and simulated payment processing. Only logged-in users can access payment.

## Steps

- [x] Step 1: Create html/pago.html - Payment page with form (card name, number, expiry, CVV), cart summary, validation, and simulated payment (80% success rate).
- [x] Step 2: Create js/pago.js - Load cart from localStorage, render summary, validate form, simulate payment, empty cart on success, redirect to index.html.
- [x] Step 3: Update js/carrito.js - Modify "Comprar" button to check login status and redirect to pago.html if logged in.
- [x] Step 4: Update css/styles.css - Add styles for payment form and summary to match theme.
- [x] Step 5: Fix auth integration - Make usuarioActual global in auth.js, remove duplicates in carrito.js, add delay for login check.
- [x] Step 6: Test - Add products, attempt buy without login (redirect to login), login, buy, complete payment, verify cart empty and redirect.

## Notes
- Payment is simulated; no real charges.
- Form validation: 16-digit card number, MM/YY expiry > current, 3-digit CVV.
- Success rate: 80% for demo purposes.
- After completion, update with [x] for done steps.
