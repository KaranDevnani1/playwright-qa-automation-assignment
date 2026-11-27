# BUG-002: Last Name Input Overwrites First Name for problem_user

**Severity:** High  
**Priority:** High  
**Account:** problem_user  
**Module:** Checkout Information  
**Environment:** SauceDemo

### Description
The Last Name field does not accept input correctly. Instead, typing into Last Name replaces the existing value in the First Name field character by character.

### Steps to Reproduce
1. Open https://www.saucedemo.com.
2. Log in using problem_user.
3. Add a product to the cart.
4. Navigate to the cart and click Checkout.
5. Enter `John` in the First Name field.
6. Click the Last Name field.
7. Type `doe`.
8. Observe both fields.

### Expected Result
- First Name should retain `John`.
- Last Name should contain `doe`.

### Actual Result
- First Name changes from `John` to `d`, then `o`, and finally `e`.
- Last Name remains empty.

### Impact
Users cannot correctly enter checkout information, preventing completion of the normal checkout process.

### Automation Coverage
Covered by `tests/ui/exploratory.spec.ts` using Playwright's `test.fail()` to document the known defect.

BUG-002 — Evidence

Screen recording: evidence/BUG-002-first-name-overwrite.mp4

The recording demonstrates the First Name field being overwritten character by character when typing into the Last Name field.

Status: Reproduced and confirmed during exploratory testing.

### Status
Reproducible during exploratory testing.