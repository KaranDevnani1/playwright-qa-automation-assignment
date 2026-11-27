import { test, expect } from '@playwright/test';
test('problem_user - Last Name input should not overwrite First Name', async ({ page }) => {
  test.fail(true, 'Known defect: Last Name input overwrites First Name for problem_user');

  await page.goto('https://www.saucedemo.com');

  await page.getByPlaceholder('Username').fill('problem_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();

  await page.locator('.btn_inventory').first().click();
  await page.locator('.shopping_cart_link').click();
  await page.getByRole('button', { name: 'Checkout' }).click();

  const firstName = page.locator('[data-test="firstName"]');
  const lastName = page.locator('[data-test="lastName"]');

  await firstName.fill('John');
  await lastName.fill('doe');

  await expect(firstName).toHaveValue('John');
  await expect(lastName).toHaveValue('doe');
});
