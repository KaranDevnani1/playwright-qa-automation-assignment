
import { Page, Locator } from '@playwright/test';

export class CartPage {
  readonly page: Page;
  readonly cartItems: Locator;
  readonly itemNames: Locator;
  readonly itemQuantities: Locator;
  readonly itemPrices: Locator;
  readonly checkoutButton: Locator;


  constructor(page: Page) {
    this.page = page;

    this.cartItems = page.getByTestId('cart-list')
      .getByTestId('inventory-item');

    this.itemNames = this.cartItems.getByTestId('inventory-item-name');
    this.itemQuantities = this.cartItems.getByTestId('item-quantity');
    this.itemPrices = this.cartItems.getByTestId('inventory-item-price');
    this.checkoutButton = page.getByTestId('checkout');
  }

  async getCartItemNames(): Promise<string[]> {
    return (await this.itemNames.allTextContents())
      .map(name => name.trim());
  }

  async getCartItemQuantities(): Promise<number[]> {
    const quantities = await this.itemQuantities.allTextContents();

    return quantities.map(quantity => Number(quantity.trim()));
  }

  async getCartItemPrices(): Promise<number[]> {
    const prices = await this.itemPrices.allTextContents();

    return prices.map(price =>
      Number(price.replace('$', '').trim())
    );
  }

  async getCartItemCount(): Promise<number> {
    return await this.cartItems.count();
  }

  async proceedToCheckout(): Promise<void> {
      await this.checkoutButton.click();
    }
}
