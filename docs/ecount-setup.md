# Ecount test integration

Confirmed customer code: `7278603348`; warehouse code: `100`. Use the existing registered barcode as PROD_CD and existing product name as PROD_DES. Use confirmed quantities only. Do not substitute physical barcode automatically.

Test company: 테일릿. Future company: 빌롱. Store company code, user ID and newly issued API key in server-side secrets, never in GitHub or browser code. Confirm outbound public IP and register it in Ecount before calling Zone or Login.

Activation is blocked until a persistent shared authentication attempt lock, per-order duplicate prevention, operator-visible error state, and secure configuration are implemented. No automatic retries; uncertain sale results require ERP reconciliation. Test endpoints only until explicit production activation. Verify VAT and company-specific required fields during test. Existing lib/ecount.ts is not yet connected to a route or UI.
