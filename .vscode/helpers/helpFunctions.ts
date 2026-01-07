import { Page, expect } from '@playwright/test';

export async function registerAndLog(page: Page, url: string, myUserFirstName: string,myUserLastName: string,myUserEmail: string, myUserPass:string) {
  await page.goto(url);
  await expect(page).toHaveURL(url);
  await expect(page.getByText('Log in')).toBeVisible();
  
  await page.goto(url);
  await page.fill('#FirstName', myUserFirstName); 
  await page.fill('#LastName', myUserLastName);
  await page.fill('#Email', myUserEmail);
  await page.fill('#Password', myUserPass);
  await page.fill('#ConfirmPassword', myUserPass);
  await page.locator("#register-button").click();
    
  while(await page.locator('xpath=.//div[@class=\'validation-summary-errors\']/ul/li[text()="The specified email already exists"]').isVisible())
  {
    myUserEmail= myUserEmail+'chngd'; // as email has been changed
    await page.fill('#Email', myUserEmail);
    await page.locator("#register-button").click();
  }
}

export async function searchForItems(page: Page, myValue: string) {
  await page.fill('#small-searchterms',myValue);
  await page.locator('xpath=.//input[@class=\'button-1 search-box-button\']').click();
  var itemsCount:number = await page.locator('xpath=.//div[@class=\'product-item\']').count();
  
  if(itemsCount==0)
  {
      await expect(page.locator('xpath=.//strong[@class=\'result\']')).toHaveText('\r\n                    No products were found that matched your criteria.\r\n                ');
  }
  else
  { 
    //itemsCount = await page.locator('xpath=.//div[@class=\'product-item\']').count();
    var currentItem:number = 0;
    var myTitlePath:string = '';

    if(itemsCount>0)
    {   
        for (let i = 0; i < itemsCount; i++) 
        {
            var currentItem=i+1;
            var myTitlePath = 'xpath=(.//div[@class=\'product-item\']/div/h2[@class=\'product-title\']/a)['+currentItem+']';

            await expect(page.locator(myTitlePath)).toContainText(new RegExp(myValue,'i'));
        }
    }
  }
}

export async function searchForItemsWithFilter(page: Page, myValue: string,myFilterValue: string) {
  await page.fill('#small-searchterms',myValue);
  await page.locator('xpath=.//input[@class=\'button-1 search-box-button\']').click();
  var itemsCount:number = await page.locator('xpath=.//div[@class=\'product-item\']').count();
  
  //console.log(itemsCount);

  if(itemsCount==0)
  {
      await expect(page.locator('xpath=.//strong[@class=\'result\']')).toHaveText('\r\n                    No products were found that matched your criteria.\r\n                ');
  }
  else
  { 
    await page.locator('xpath=.//input[@id=\'As\']').click(); //open advanced options
    await page.fill('#Pf',myFilterValue);
    await page.locator('xpath=.//input[@class=\'button-1 search-button\']').click(); // data has been narrowed
    itemsCount = await page.locator('xpath=.//div[@class=\'product-item\']').count();
    
    var currentItem:number = 0;
    var myTitlePath:string = '';
    var myPricePath:string = '';
    var myPriceValueString:number;
    var myFilterValueAsNumber:number = +myFilterValue;

    if(itemsCount>0)
    {   
        for (let i = 0; i < itemsCount; i++) 
        {
            var currentItem=i+1;
            var myTitlePath = 'xpath=(.//div[@class=\'product-item\']/div/h2[@class=\'product-title\']/a)['+currentItem+']';
            var myPricePath = 'xpath=(.//div[@class=\'product-item\']/div/div/div/span[@class=\'price actual-price\'])['+currentItem+']';
            var myPriceValue = +await page.locator(myPricePath).innerText();

            await expect(page.locator(myTitlePath)).toContainText(new RegExp(myValue,'i'));
            expect(myPriceValue).toBeGreaterThanOrEqual(myFilterValueAsNumber);
        }
    }
  }
}

export async function findMenuElemMoveToIt(page: Page, myValue:string) {
  var myValueXpath = 'xpath=.//ul[@class=\'top-menu\']//a[text()[contains(.,\''+myValue+'\')]]'
  await expect (page.locator(myValueXpath)).toBeVisible();
  await page.locator(myValueXpath).hover();
}

export async function findMenuElemMoveToItClick(page: Page, myValue:string) {
  var myValueXpath = 'xpath=.//ul[@class=\'top-menu\']//a[text()[contains(.,\''+myValue+'\')]]'
  
  await expect (page.locator(myValueXpath)).toBeVisible();
  // rest of test make sense only if above line passed
  await page.locator(myValueXpath).hover();
  await page.locator(myValueXpath).click();
  var myCatXpath:string = 'xpath=.//div[@class=\'page-title\']/h1[text()[contains(.,\''+myValue+'\')]]';
  await expect (page.locator(myCatXpath)).toHaveText(myValue);
}

export async function productSearchOpenProductIfOneOrMoreAndCheck(page: Page) {
  var itemsCount:number = await page.locator('xpath=.//div[@class=\'product-item\']').count();

  if(itemsCount>0) //case, when there are results, so lets use first returned item
  {
    const myItemTitle = await page.locator('xpath=(.//div[@class=\'product-item\']/div/h2/a)[1]').textContent();
    await page.locator('xpath=.//div[@class=\'product-item\']').first().click();
    const detailsPageHeader = await page.locator('xpath=.//div[@class="overview"]/div/h1').textContent();
    expect (detailsPageHeader).toContain(myItemTitle); // check title of opened product page and compare to previously selected item title
  }
  else
  {
    console.log("No items found");
  }

}
export async function addProductToCartFromMainSearch(page: Page, numberOfItemsToBeAdded: number) {
  var itemsCount:number = await page.locator('xpath=.//div[@class=\'product-item\']').count();
  var availableItemsCount = await page.locator('xpath=(.//input[@class="button-2 product-box-add-to-cart-button"])[1]').count();

  if(itemsCount>0 && availableItemsCount>0) // need to not obly be available in results but also possible to be added to cart
  {
    const cartItemsCounterOnStart = (await page.locator('xpath=.//li[@id="topcartlink"]//span[@class="cart-qty"]').innerText()).replace(/[()]/g, '');
    var cartItemsCounterOnStartNumber:number = +cartItemsCounterOnStart;

    for (let i = 0; i < numberOfItemsToBeAdded; i++) {
      await page.locator('xpath=.//input[@class="button-2 product-box-add-to-cart-button"]').first().click();
      await expect (page.locator('xpath=.//div[@id=\'bar-notification\']/p[@class=\'content\'][text()=\'The product has been added to your \']/a[text()=\'shopping cart\']')).toBeVisible();
      await page.locator('xpath=.//div[@id=\'bar-notification\']/span[@class=\'close\']').click();
      await expect (page.locator('xpath=.//div[@id=\'bar-notification\']/p[@class=\'content\'][text()=\'The product has been added to your \']/a[text()=\'shopping cart\']')).toBeHidden();
    }
    const cartItemsCounterOnStop = (await page.locator('xpath=.//li[@id="topcartlink"]//span[@class="cart-qty"]').innerText()).replace(/[()]/g, '');;
    var cartItemsCounterOnStopNumber:number = +cartItemsCounterOnStop;
    
    //console.log(cartItemsCounterOnStop);
    //console.log(cartItemsCounterOnStartNumber);
    //console.log(numberOfItemsToBeAdded);
    expect (cartItemsCounterOnStopNumber).toBe(cartItemsCounterOnStartNumber+numberOfItemsToBeAdded);
  }
  else if(itemsCount>0 && availableItemsCount==0)
  {
    console.log("There are no items available in stock");
  }
  else
  {
    console.log("No items found");
  }
  

}
export async function confirmCartPage(page: Page) {

  var myCartPageUrl:string = 'https://demowebshop.tricentis.com/cart';
  await expect(page).toHaveURL(myCartPageUrl);
}
export async function goToMyCart(page: Page) {

  await expect (page.locator('xpath=.//li[@id="topcartlink"]')).toBeVisible();
  await page.locator('xpath=.//li[@id="topcartlink"]').click();
  await confirmCartPage(page);
}
export async function checkCartTotals(page: Page) {

  await goToMyCart(page);
  await page.locator('xpath=.//h1[text()=\'Shopping cart\']').click(); //
  var cartItemsNumer:number = await page.locator('xpath=.//tr[@class="cart-item-row"]').count();
  var productUnitPrice:number;
  var productQty:number;
  var productTotalPrice:number;
  var sumOfProductsTotals:number =0 ;

  if(cartItemsNumer>0)
  {
    for (let i = 0; i < cartItemsNumer; i++) {
      var currentItemUnitPrice:string = 'xpath=(.//tr[@class="cart-item-row"]//span[@class=\'product-unit-price\'])['+(i+1)+']';
      productUnitPrice = +await page.locator(currentItemUnitPrice).innerText();
      
      var currentItemQty:string = 'xpath=(//tr[contains(@class,"cart-item-row")]//input[contains(@class,"qty-input")])[' + (i + 1) + ']';;
      productQty = +await page.locator(currentItemQty).inputValue();

      var currentItemTotal:string = 'xpath=(.//tr[@class="cart-item-row"]//span[@class=\'product-subtotal\'])['+(i+1)+']';
      productTotalPrice = +await page.locator(currentItemTotal).innerText();
      sumOfProductsTotals= sumOfProductsTotals+productTotalPrice;

      await expect(productTotalPrice).toBe(productQty*productUnitPrice);
    }
    const cartTotal = await page.locator('xpath=.//td[@class="cart-total-right"]//span[@class=\'product-price order-total\']/strong').textContent();
    expect(cartTotal).not.toBeNull;
    var cartTotalNumber:number = +cartTotal;
    expect (cartTotalNumber).toBe(sumOfProductsTotals);
  }
  else //case when cart should be empty
  {
    await expect(page.locator('xpath=.//div[@class=\'order-summary-content\']')).toHaveText("\r\n    \r\n    \r\nYour Shopping Cart is empty!    ");
    //await expect (page.locator('xpath=.//td[@class="cart-total-right"]//span[@class=\'product-price order-total\']/strong').textContent()).toBe(0.00);
  }

}

export async function UpdateCartItemsQtyAndCheckTotals(page: Page, qtyToBeSet:number) {
  await confirmCartPage(page);

  await page.locator('xpath=.//h1[text()=\'Shopping cart\']').click();
  var cartItemsNumer:number = await page.locator('xpath=.//tr[@class="cart-item-row"]').count();
  var sumOfProductsTotals:number=0;

  if(cartItemsNumer>0)
  {
    for (let i = 0; i < cartItemsNumer; i++) {
      //console.log('step1:'+sumOfProductsTotals);
      var currentItemQty:string = 'xpath=(//tr[contains(@class,"cart-item-row")]//input[contains(@class,"qty-input")])[' + (i + 1) + ']';;
      var startQty:number = +await page.locator(currentItemQty).inputValue();
      
      await page.locator(currentItemQty).fill(qtyToBeSet.toString());
      var updatedQty:number = +await page.locator(currentItemQty).inputValue();
      expect(updatedQty).toBe(qtyToBeSet); 
      await page.locator('xpath=.//input[@class=\'button-2 update-cart-button\']').click();
      expect(updatedQty).toBe(qtyToBeSet);

      var currentItemUnitPrice:string = 'xpath=(.//tr[@class="cart-item-row"]//span[@class=\'product-unit-price\'])['+(i+1)+']';
      var productUnitPrice:number = +await page.locator(currentItemUnitPrice).innerText();
      var currentItemTotal:string = 'xpath=(.//tr[@class="cart-item-row"]//span[@class=\'product-subtotal\'])['+(i+1)+']';
      var productTotalPrice = +await page.locator(currentItemTotal).innerText();
      await expect(productTotalPrice).toBe(updatedQty*productUnitPrice);
      
      var sumOfProductsTotals= sumOfProductsTotals+productTotalPrice;
    }
    const cartTotal = await page.locator('xpath=.//td[@class="cart-total-right"]//span[@class=\'product-price order-total\']/strong').textContent();
    expect (cartTotal).not.toBeNull();
    var cartTotalNumber:number = +cartTotal;
    expect (cartTotalNumber).toBe(sumOfProductsTotals);
    //await expect (page.locator('xpath=.//td[@class="cart-total-right"]//span[@class=\'product-price order-total\']/strong').textContent()).toBe(sumOfProductsTotals);
    //console.log(sumOfProductsTotals);

  }
  else //case when cart should be empty
  {
    await expect(page.locator('xpath=.//div[@class=\'order-summary-content\']')).toHaveText("\r\n    \r\n    \r\nYour Shopping Cart is empty!    ");
    //await expect (page.locator('xpath=.//td[@class="cart-total-right"]//span[@class=\'product-price order-total\']/strong').textContent()).toBe(0.00);
  }
  
}

export async function addDiscount(page: Page, discountValue:string, isValid:boolean) {

  var myDiscountField:string = 'xpath=.//input[@name="discountcouponcode"]';
  await expect (page.locator('xpath=.//li[@id="topcartlink"]')).toBeVisible();
  await confirmCartPage(page);
  await expect (page.locator(myDiscountField)).toBeVisible();
  await page.locator(myDiscountField).fill(discountValue);

  var updatedDiscountValue:string = await page.locator(myDiscountField).inputValue();
  //console.log(updatedDiscountValue);
  //console.log(discountValue);
  expect(updatedDiscountValue).toBe(discountValue);
  await page.locator('xpath=.//input[@name="applydiscountcouponcode"]').click();

  var invalidDiscountMsg:string = "The coupon code you entered couldn't be applied to your order";
  var discountField:string = 'xpath=.//div[@class=\'coupon-box\']/div[@class=\'message\']';
  var fieldMsgText:string = await page.locator(discountField).innerText();

  if(isValid==true)
  {
    if( await page.locator(discountField).isVisible())
    {
      expect (fieldMsgText).not.toContain(invalidDiscountMsg);
    }
  }
  else
  {
    if( await page.locator(discountField).isVisible())
    {
      expect (fieldMsgText).toContain(invalidDiscountMsg);
    }
  }
}