
import { test, expect } from '../../src/fixtures/ui-fixtures';

test.describe('Login functionality', () => {

  test('should login successfully with valid credentials @smoke @regression', async ({ loginPage }) => {
    await loginPage.navigate();

    await loginPage.login('standard_user', 'secret_sauce');

    await loginPage.verifyLoginSuccess();

  });

  test('should display an error for locked out user @regression', async ({ loginPage }) => {
    await loginPage.navigate();

    await loginPage.login('locked_out_user', 'secret_sauce');

    await loginPage.verifyLoginError(
      'Sorry, this user has been locked out'
    );
  });

  test('should display an error for invalid credentials @regression', async ({ loginPage }) => {
    await loginPage.navigate();

    await loginPage.login('invalid_user', 'wrong_password');

    await loginPage.verifyLoginError(
      'Username and password do not match'
    );
  });

});
