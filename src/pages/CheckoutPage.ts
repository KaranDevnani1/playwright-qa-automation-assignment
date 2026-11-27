
import { Page, Locator } from '@playwright/test';

export class CheckoutPage {
  readonly page: Page;

  // Checkout information page
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly errorMessage: Locator;

  // Checkout overview page
  readonly summaryItems: Locator;
  readonly itemNames: Locator;
  readonly itemQuantities: Locator;
  readonly itemPrices: Locator;
  readonly paymentInformation: Locator;
  readonly shippingInformation: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;
  readonly cancelButton: Locator;

  // Order completion page
  readonly completionTitle: Locator;
  readonly completionHeader: Locator;
  readonly completionMessage: Locator;
  readonly backToProductsButton: Locator;
  readonly generatePdfButton: Locator;

  constructor(page: Page) {
    this.page = page;

    // Checkout information
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.errorMessage = page.getByTestId('error');

    // Checkout overview
    this.summaryItems = page.getByTestId('cart-list')
      .getByTestId('inventory-item');

    this.itemNames = this.summaryItems.getByTestId('inventory-item-name');
    this.itemQuantities = this.summaryItems.getByTestId('item-quantity');
    this.itemPrices = this.summaryItems.getByTestId('inventory-item-price');

    this.paymentInformation = page.getByTestId('payment-info-value');
    this.shippingInformation = page.getByTestId('shipping-info-value');

    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');

    this.finishButton = page.getByTestId('finish');
    this.cancelButton = page.getByTestId('cancel');

    // Order completion
    this.completionTitle = page.getByTestId('title');
    this.completionHeader = page.getByTestId('complete-header');    
    this.completionMessage = page.getByTestId('complete-text');
    this.backToProductsButton = page.getByTestId('back-to-products');
    this.generatePdfButton = page.getByTestId('generate-pdf-order');
  }

  async fillCheckoutInformation(
    firstName: string,
    lastName: string,
    postalCode: string
  ): Promise<void> {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
  }

  async getItemNames(): Promise<string[]> {
    return (await this.itemNames.allTextContents())
      .map(name => name.trim());
  }

  async getItemQuantities(): Promise<number[]> {
    const quantities = await this.itemQuantities.allTextContents();

    return quantities.map(quantity => Number(quantity.trim()));
  }

  async getItemPrices(): Promise<number[]> {
    const prices = await this.itemPrices.allTextContents();

    return prices.map(price =>
      Number(price.replace('$', '').trim())
    );
  }

  async finishCheckout(): Promise<void> {
    await this.finishButton.click();
  }

  async cancelCheckout(): Promise<void> {
    await this.cancelButton.click();
  }

  async backToProducts(): Promise<void> {
    await this.backToProductsButton.click();
  }

    async submitCheckoutInformation(
    firstName: string,
    lastName: string,
    postalCode: string
    ): Promise<void> {
    await this.fillCheckoutInformation(
        firstName,
        lastName,
        postalCode
    );

    await this.continue();
    }
}
