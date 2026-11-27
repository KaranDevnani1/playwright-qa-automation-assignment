
import { test, expect } from '@playwright/test';

const BASE_URL = 'https://www.saucedemo.com';
const PASSWORD = 'secret_sauce';

// Reusable login helper
async function login(
  page: import('@playwright/test').Page,
  username = 'standard_user'
) {
  await page.goto(BASE_URL);

  await page.getByPlaceholder('Username').fill(username);
  await page.getByPlaceholder('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page).toHaveURL(/inventory.html/);
}

// --------------------------------------------------
// 1. Login Works
// --------------------------------------------------

test('login works @legacy', async ({ page }) => {
  await login(page);

  await expect(page.locator('.title')).toHaveText('Products');
});

// --------------------------------------------------
// 2. Add Item to Cart
// --------------------------------------------------

test('add item to cart @legacy', async ({ page }) => {
  await login(page);

  await page.getByRole('button', { name: 'Add to cart' }).first().click();

  await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
});

// --------------------------------------------------
// 3. Cart Has Two Items
// --------------------------------------------------

test('cart has two items @legacy', async ({ page }) => {
  await login(page, 'performance_glitch_user');

  const addButtons = page.getByRole('button', { name: 'Add to cart' });

  await addButtons.nth(0).click();
  await addButtons.nth(1).click();

  await page.locator('.shopping_cart_link').click();

  await expect(page).toHaveURL(/cart.html/);
  await expect(page.locator('.cart_item')).toHaveCount(2);
});

// --------------------------------------------------
// 4. Sort by Price Low to High
// --------------------------------------------------


test('sort by price low to high @legacy', async ({ page }) => {
  await login(page);

  const priceLocator = page.locator('.inventory_item_price');

  // Verify all six products are displayed.
  await expect(priceLocator).toHaveCount(6);

  // Capture original prices.
  const originalPrices = await priceLocator.allTextContents();

  // Calculate expected ascending order.
  const expectedPrices = originalPrices
    .map(price => Number(price.replace('$', '')))
    .sort((a, b) => a - b);

  // Ensure all prices were converted successfully.
  expect(expectedPrices.every(price => Number.isFinite(price))).toBe(true);

  // Select Price: Low to High.
  await page.locator('.product_sort_container').selectOption('lohi');

  // Verify actual displayed order.
  await expect.poll(async () => {
    const actualPrices = await priceLocator.allTextContents();

    return actualPrices.map(price => Number(price.replace('$', '')));
  }).toEqual(expectedPrices);
});
