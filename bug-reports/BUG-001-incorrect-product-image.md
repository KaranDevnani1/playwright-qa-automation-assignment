# BUG-001: Incorrect Product Images Displayed on Inventory Page for problem_user

**Severity:** Medium  
**Priority:** Medium  
**Account:** `problem_user`  
**Module:** Inventory / Product Listing  
**Environment:** SauceDemo

### Description

When logged in using `problem_user`, all products on the Inventory page display dog-face images instead of their corresponding product images. However, the same products display their correct cover images in the Dynamic Catalog.

### Steps to Reproduce

1. Open https://www.saucedemo.com.
2. Log in using `problem_user` with the provided password.
3. Navigate to the Inventory page.
4. Observe the cover images displayed for all products.
5. Navigate to the Dynamic Catalog.
6. Compare the product images between the two sections.

### Expected Result

Each product should display its correct corresponding cover image consistently across the Inventory page and Dynamic Catalog.

### Actual Result

All products on the Inventory page display dog-face images instead of their corresponding product images. The same products display the correct cover images in the Dynamic Catalog.

### Impact

Incorrect product images can mislead users, make products difficult to identify, and reduce confidence in the product catalogue.

BUG-001 — Evidence

Screenshot: evidence/BUG-001-image.png

Status: Reproduced and confirmed. All product cover images on the Inventory page display dog faces for problem_user, even after the page finishes loading. The Dynamic Catalog displays the correct product images.

### Status

Reproduced. The issue affects all product cover images on the Inventory page for `problem_user`. The Dynamic Catalog displays the correct images.