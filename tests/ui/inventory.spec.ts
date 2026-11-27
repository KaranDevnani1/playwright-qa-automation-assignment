
import { test, expect } from '../../src/fixtures/ui-fixtures';

test.describe('Product sorting', () => {

  test.use({
    storageState: 'playwright/.auth/standard_user_auth.json',
  });

  // Expected product names in alphabetical order
  const expectedNamesAZ = [
    'Sauce Labs Backpack',
    'Sauce Labs Bike Light',
    'Sauce Labs Bolt T-Shirt',
    'Sauce Labs Fleece Jacket',
    'Sauce Labs Onesie',
    'Test.allTheThings() T-Shirt (Red)',
  ];

  // Expected product prices in ascending order
  const expectedPricesLowToHigh = [
    '$7.99',
    '$9.99',
    '$15.99',
    '$15.99',
    '$29.99',
    '$49.99',
  ];
  const expectedProductsLowToHigh = [
  'Sauce Labs Onesie',
  'Sauce Labs Bike Light',
  'Sauce Labs Bolt T-Shirt',
  'Test.allTheThings() T-Shirt (Red)',
  'Sauce Labs Backpack',
  'Sauce Labs Fleece Jacket',
];

  test('should sort products by name A to Z @regression', async ({ inventoryPage }) => {
    await inventoryPage.navigate();

    await inventoryPage.sortProducts('az');

    await expect(inventoryPage.productNames)
      .toHaveText(expectedNamesAZ);
  });

  test('should sort products by name Z to A @regression', async ({ inventoryPage }) => {
    await inventoryPage.navigate();

    await inventoryPage.sortProducts('za');

    await expect(inventoryPage.productNames)
      .toHaveText([...expectedNamesAZ].reverse());
  });

  test('should sort products by price low to high @smoke @regression', async ({ inventoryPage }) => {
    await inventoryPage.navigate();

    await inventoryPage.sortProducts('lohi');

    await expect(inventoryPage.productPrices)
      .toHaveText(expectedPricesLowToHigh);
    await expect(inventoryPage.productNames)
      .toHaveText(expectedProductsLowToHigh);
  });

  test('should sort products by price high to low @regression', async ({ inventoryPage }) => {
    await inventoryPage.navigate();

    await inventoryPage.sortProducts('hilo');

    await expect(inventoryPage.productPrices)
      .toHaveText([...expectedPricesLowToHigh].reverse());
  });

});
