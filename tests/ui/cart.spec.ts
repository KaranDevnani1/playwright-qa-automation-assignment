
import { test, expect } from '../../src/fixtures/ui-fixtures';

test.describe('Shopping cart functionality', () => {

  test.use({
    storageState: 'playwright/.auth/standard_user_auth.json',
  });

  test('should add a product to the cart @smoke @regression', async ({
    inventoryPage
  }) => {
    await inventoryPage.navigate();

    await inventoryPage.addProductToCart('Sauce Labs Backpack');

    // Verify cart badge count
    await expect(inventoryPage.cartBadge).toHaveText('1');

    // Verify product button changes to Remove
    const product = inventoryPage.productCards.filter({
      hasText: 'Sauce Labs Backpack'
    });

    await expect(
      product.getByRole('button', { name: 'Remove' })
    ).toBeVisible();
  });

  test('should remove a product from the cart @regression', async ({
    inventoryPage
  }) => {
    await inventoryPage.navigate();

    await inventoryPage.addProductToCart('Sauce Labs Backpack');

    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.removeProductFromCart('Sauce Labs Backpack');

    // Verify badge disappears when cart is empty
    await expect(inventoryPage.cartBadge).toHaveCount(0);
  });

  test('should display correct cart count and contents @smoke @regression', async ({
    inventoryPage,
    cartPage
  }) => {
    const expectedProducts = [
      'Sauce Labs Backpack',
      'Sauce Labs Bike Light'
    ];

    const expectedQuantities = ['1', '1'];
    const expectedPrices = ['$29.99', '$9.99'];

    // Add products
    await inventoryPage.navigate();

    await inventoryPage.addProductToCart('Sauce Labs Backpack');
    await inventoryPage.addProductToCart('Sauce Labs Bike Light');

    // Verify inventory cart badge
    await expect(inventoryPage.cartBadge).toHaveText('2');

    // Navigate to cart
    await inventoryPage.openCart();

    await expect(inventoryPage.page).toHaveURL(/cart\.html/);

    // Verify cart item count
    await expect(cartPage.cartItems).toHaveCount(2);

    // Verify exact product names
    await expect(cartPage.itemNames).toHaveText(expectedProducts);

    // Verify product quantities
    await expect(cartPage.itemQuantities).toHaveText(expectedQuantities);

    // Verify individual product prices
    await expect(cartPage.itemPrices).toHaveText(expectedPrices);
  });

  test('should retain cart products after page reload @regression', async ({
    inventoryPage,
    cartPage
  }) => {
    const expectedProducts = [
      'Sauce Labs Backpack',
      'Sauce Labs Bike Light'
    ];

    const expectedQuantities = ['1', '1'];
    const expectedPrices = ['$29.99', '$9.99'];

    // Add products to cart
    await inventoryPage.navigate();

    await inventoryPage.addProductToCart('Sauce Labs Backpack');
    await inventoryPage.addProductToCart('Sauce Labs Bike Light');

    await expect(inventoryPage.cartBadge).toHaveText('2');

    // Navigate to cart page
    await inventoryPage.openCart();

    await expect(inventoryPage.page).toHaveURL(/cart\.html/);

    // Reload cart page
    await inventoryPage.page.reload();

    // Verify cart item count after reload
    await expect(cartPage.cartItems).toHaveCount(2);

    // Verify exact product names
    await expect(cartPage.itemNames).toHaveText(expectedProducts);

    // Verify product quantities
    await expect(cartPage.itemQuantities).toHaveText(expectedQuantities);

    // Verify individual product prices
    await expect(cartPage.itemPrices).toHaveText(expectedPrices);

    // Verify cart badge after reload
    await expect(inventoryPage.cartBadge).toHaveText('2');
  });

});
