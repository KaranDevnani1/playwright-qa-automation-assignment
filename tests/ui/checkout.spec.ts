
import { test, expect } from '../../src/fixtures/ui-fixtures';
import { generateCheckoutData } from '../../src/utils/test-data';

test.describe('Checkout functionality', () => {

  test.use({
    storageState: 'playwright/.auth/standard_user_auth.json',
  });

  test.beforeEach(async ({ inventoryPage, cartPage }) => {
    await inventoryPage.navigate();

    await inventoryPage.addProductToCart('Sauce Labs Backpack');
    await inventoryPage.addProductToCart('Sauce Labs Bike Light');

    await expect(inventoryPage.cartBadge).toHaveText('2');

    await inventoryPage.openCart();
    await cartPage.proceedToCheckout();

    await expect(inventoryPage.page)
      .toHaveURL(/checkout-step-one\.html/);
  });

  // CHECKOUT FORM VALIDATION

  test('should show error when first name is empty @regression', async ({
    checkoutPage
  }) => {
    const customer = generateCheckoutData();

    await checkoutPage.lastNameInput.fill(customer.lastName);
    await checkoutPage.postalCodeInput.fill(customer.postalCode);
    await checkoutPage.continue();

    await expect(checkoutPage.errorMessage)
      .toContainText('First Name is required');
  });

  test('should show error when last name is empty @regression', async ({
    checkoutPage
  }) => {
    const customer = generateCheckoutData();

    await checkoutPage.firstNameInput.fill(customer.firstName);
    await checkoutPage.continue();

    await expect(checkoutPage.errorMessage)
      .toContainText('Last Name is required');
  });

  test('should show error when postal code is empty @regression', async ({
    checkoutPage
  }) => {
    const customer = generateCheckoutData();

    await checkoutPage.firstNameInput.fill(customer.firstName);
    await checkoutPage.lastNameInput.fill(customer.lastName);
    await checkoutPage.continue();

    await expect(checkoutPage.errorMessage)
      .toContainText('Postal Code is required');
  });

  // CHECKOUT OVERVIEW

  test('should display correct checkout overview details @smoke @regression', async ({
    checkoutPage
  }) => {
    const customer = generateCheckoutData();

    await checkoutPage.submitCheckoutInformation(
      customer.firstName,
      customer.lastName,
      customer.postalCode
    );

    // Verify checkout overview navigation
    await expect(checkoutPage.page)
      .toHaveURL(/checkout-step-two\.html/);

    await expect(
      checkoutPage.page.getByTestId('checkout-summary-container')
    ).toBeVisible();

    // Verify products
    await expect(checkoutPage.itemNames).toHaveText([
      'Sauce Labs Backpack',
      'Sauce Labs Bike Light'
    ]);

    // Verify quantities
    await expect(checkoutPage.itemQuantities).toHaveText(['1', '1']);

    // Verify prices
    await expect(checkoutPage.itemPrices).toHaveText([
      '$29.99',
      '$9.99'
    ]);

    // Verify payment and shipping
    await expect(checkoutPage.paymentInformation)
      .toHaveText('SauceCard #31337');

    await expect(checkoutPage.shippingInformation)
      .toHaveText('Free Pony Express Delivery!');

    // Verify price calculations
    await expect(checkoutPage.subtotalLabel)
      .toHaveText('Item total: $39.98');

    await expect(checkoutPage.taxLabel)
      .toHaveText('Tax: $3.20');

    await expect(checkoutPage.totalLabel)
      .toHaveText('Total: $43.18');
  });

  // ORDER COMPLETION

  test('should complete checkout successfully @smoke @regression', async ({
    checkoutPage
  }) => {
    const customer = generateCheckoutData();

    await checkoutPage.submitCheckoutInformation(
      customer.firstName,
      customer.lastName,
      customer.postalCode
    );

    await expect(checkoutPage.page)
      .toHaveURL(/checkout-step-two\.html/);

    await expect(checkoutPage.totalLabel)
      .toHaveText('Total: $43.18');

    await checkoutPage.finishCheckout();

    // Verify order completion
    await expect(checkoutPage.page)
      .toHaveURL(/checkout-complete\.html/);

    await expect(checkoutPage.completionTitle)
      .toHaveText('Checkout: Complete!');

    await expect(checkoutPage.completionHeader)
      .toHaveText('Thank you for your order!');

    await expect(checkoutPage.completionMessage)
      .toHaveText(
        'Your order has been dispatched, and will arrive just as fast as the pony can get there!'
      );

    // Navigate back to inventory
    await expect(checkoutPage.backToProductsButton)
      .toBeVisible();

    await checkoutPage.backToProducts();

    await expect(checkoutPage.page)
      .toHaveURL(/inventory\.html/);

    await expect(checkoutPage.page.getByTestId('title'))
      .toHaveText('Products');

    // Verify cart is cleared after successful checkout
    await expect(checkoutPage.page.getByTestId('shopping-cart-badge'))
      .toHaveCount(0);
  });

  // CHECKOUT CANCELLATION

  test('should return to inventory when cancelling checkout overview @regression', async ({
    checkoutPage
  }) => {
    const customer = generateCheckoutData();

    await checkoutPage.submitCheckoutInformation(
      customer.firstName,
      customer.lastName,
      customer.postalCode
    );

    await expect(checkoutPage.page)
      .toHaveURL(/checkout-step-two\.html/);

    await checkoutPage.cancelCheckout();

    await expect(checkoutPage.page)
      .toHaveURL(/inventory\.html/);
  });

});
