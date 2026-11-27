# BUG-003: Application Allows Order Placement with an Empty Cart ($0.00 Order)

**Severity:** High  
**Priority:** High  
**Account:** standard_user  
**Module:** Cart / Checkout  
**Environment:** SauceDemo

### Description

The application allows a user to complete the entire checkout process and place an order even when the shopping cart contains no products. The order is successfully completed with a total amount of $0.00.

### Steps to Reproduce

1. Open https://www.saucedemo.com.
2. Log in using `standard_user`.
3. Do not add any products to the cart.
4. Open the shopping cart and verify that it is empty.
5. Click Checkout.
6. Enter the required checkout information.
7. Continue to the checkout overview.
8. Verify that the item total and order total are $0.00.
9. Click Finish.
10. Observe the order confirmation page.

### Expected Result

The application should prevent users from proceeding with checkout when the cart is empty and display an appropriate message asking them to add at least one product.

An order should not be created or confirmed without any products.

### Actual Result

The application allows the user to:
- Proceed through checkout with an empty cart.
- Reach the checkout overview with an item total of $0.00.
- Complete the order by clicking Finish.
- View the order confirmation page despite having no products.

### Impact

This is a business-logic validation issue. The application allows invalid orders to be completed without any products, potentially resulting in incorrect order records and inconsistent business transactions.

BUG-003 — Evidence

Screen recording: evidence/BUG-003-empty-cart-checkout.mp4

PDF order confirmation: evidence/BUG-003-empty-cart-checkout.pdf

The recording demonstrates the complete checkout process with an empty cart.

The PDF confirms that the order was completed with no products and a total amount of $0.00.

Status: Reproduced and confirmed. The application successfully completes an order with an empty cart and generates an order confirmation showing a $0.00 total.