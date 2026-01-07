import { test, expect } from '@playwright/test';
import {addDiscount, addProductToCartFromMainSearch, checkCartTotals, findMenuElemMoveToIt, findMenuElemMoveToItClick, goToMyCart, productSearchOpenProductIfOneOrMoreAndCheck, registerAndLog, searchForItems, searchForItemsWithFilter, UpdateCartItemsQtyAndCheckTotals} from '../.vscode/helpers/helpFunctions.ts';

//variables and data used during the tests
var myPageUrl:string = 'https://demowebshop.tricentis.com';
var myPageRegisterUrl:string = myPageUrl + '/register';
var validatorTextFirstName: string = 'First name is required.';
var validatorTextLastName: string = 'Last name is required.';
var validatorTextEmail: string = 'Email is required.';
var validatorTextEmail2: string = 'Wrong email';
var validatorTextPassword: string = 'Password is required.';
var validatorTextPassword2: string = 'The password should have at least 6 characters.';
var validatorTextConfirmPassword: string = 'Password is required.';
var validatorTextConfirmPassword2: string = 'The password and confirmation password do not match.';

var resultProperMsg: string = '\r\n            Your registration completed\r\n        ';

var currentUnique:number = Date.now(); //get unique value for current user needs
var userUnique: string = currentUnique.toString(); //convert to string

var testUserFirstName: string = `testFirstName${userUnique}`;
var testUserLastName: string = `testLastName${userUnique}`;
var testUserEmail: string =`testEmail${userUnique}@mail.com`;
var testUserPassword: string=`testPass${userUnique}@mail.com`;

//tests
test('1.User Registration - Page is available', async ({ page }) => {
  await page.goto(myPageUrl);
  await expect(page).toHaveURL(myPageUrl);
  await expect(page.getByText('Log in')).toBeVisible();
  //await expect(page.locator()).toHaveText('Log In');
});

test('1.User Registration - Go directly to register page', async ({ page }) => {
  // 1.1 Navigate to the signup page.
  await page.goto(myPageRegisterUrl);
});

test('1.User Registration - Go to register page from main page', async ({ page }) => {
  // 1.1 Navigate to the signup page, check to be sure it is available for users from main page

  await page.goto(myPageUrl);
  await expect(page).toHaveURL(myPageUrl);
  await page.locator('xpath=.//div[@class=\'header-links\']/ul/li/a[text()=\'Register\']').click();
  await expect(page).toHaveURL(myPageRegisterUrl);
});

test('1.User Registration - New user creation case - is validation available', async ({ page }) => {
  // 1.3 • Handle user input validations (cover at least one validation case).

  await page.goto(myPageUrl);
  await expect(page).toHaveURL(myPageUrl);
  await page.locator('xpath=.//div[@class=\'header-links\']/ul/li/a[text()=\'Register\']').click();
  await expect(page).toHaveURL(myPageRegisterUrl);
  
  //main cases validators visibility check
  await page.locator("#register-button").click();
  await expect.soft(page.locator('xpath=.//span[@class=\'field-validation-error\']/span[@for=\'FirstName\']')).toHaveText(validatorTextFirstName);
  await expect.soft(page.locator('xpath=.//span[@class=\'field-validation-error\']/span[@for=\'LastName\']')).toHaveText(validatorTextLastName);
  await expect.soft(page.locator('xpath=.//span[@class=\'field-validation-error\']/span[@for=\'Email\']')).toHaveText(validatorTextEmail);
  await expect.soft(page.locator('xpath=.//span[@class=\'field-validation-error\']/span[@for=\'Password\']')).toHaveText(validatorTextPassword);
  await expect.soft(page.locator('xpath=.//span[@class=\'field-validation-error\']/span[@for=\'ConfirmPassword\']')).toHaveText(validatorTextConfirmPassword);
  
  //email format check
  await page.fill('#Email', `testEmailInvalidFormat`);
  await page.locator('xpath=.//h1').click(); //to trigger msg update
  await expect.soft(page.locator('xpath=.//span[@class=\'field-validation-error\']/span[@for=\'Email\']')).toHaveText(validatorTextEmail2);
  
  //test 5 chars for password
  await page.fill('#Password', `testP`);
  await page.locator('xpath=.//h1').click(); //to trigger msg update
  await expect.soft(page.locator('xpath=.//span[@class=\'field-validation-error\']/span[@for=\'Password\']')).toHaveText(validatorTextPassword2);
  
  //test 6 white chars for password
  await page.fill('#Password', `      `);
  await page.locator('xpath=.//h1').click(); //to trigger msg update
  await expect.soft(page.locator('xpath=.//span[@class=\'field-validation-error\']/span[@for=\'Password\']')).toHaveText(validatorTextPassword);

  //test 6 white chars + 1 proper char for password
  await page.fill('#Password', `      a`);
  await page.locator('xpath=.//h1').click(); //to trigger msg update
  await expect.soft(page.locator('xpath=.//span[@class=\'field-validation-error\']/span[@for=\'Password\']')).toHaveText(validatorTextPassword2);
  
  //test when password and cofirmpassword are different
  await page.fill('#Password', `abcdef`);
  await page.fill('#ConfirmPassword', `abcdefg`);
  await page.locator('xpath=.//h1').click(); //to trigger msg update
  await expect.soft(page.locator('xpath=.//span[@class=\'field-validation-error\']/span[@for=\'ConfirmPassword\']')).toHaveText(validatorTextConfirmPassword2);

});

test('1.User Registration - New user creation proper case', async ({ page }) => {
  // 1.2 Create a new user account using a unique username/email/password
  // 1.4 Verify successful registration and expected navigation.

  await page.goto(myPageRegisterUrl);
  await expect(page).toHaveURL(myPageRegisterUrl);
  //fill in unique reg data
  await page.fill('#FirstName', testUserFirstName); 
  await page.fill('#LastName', testUserLastName);
  await page.fill('#Email', testUserEmail);
  await page.fill('#Password', testUserPassword);
  await page.fill('#ConfirmPassword', testUserPassword);

  await page.locator("#register-button").click();
  //confirm success
  await expect(page.locator('xpath=.//div[@class=\'page registration-result-page\']/div/div[@class=\'result\']')).toHaveText(resultProperMsg); //check if registration status is proper
  await expect(page.locator('xpath=.//input[@class=\'button-1 register-continue-button\']')).toBeVisible(); //check is continue button is visible
  await expect(page.locator('xpath=.//div[@class=\'header-links\']/ul/li/a[@class=\'account\']')).toHaveText(testUserEmail); //check if user has been logged and page headers has been updated properly
});

test('2. Login / Session', async ({ page }) => {
  /*
  2. Login / Session
  • Log in with valid credentials (newly created or existing).
  • Verify a clear logged-in state.
  • Verify session persistence (e.g., refresh and confirm the user remains logged in).
  • Logout and confirm the logged-out state.
  */
  await page.goto(myPageUrl);
  await expect(page).toHaveURL(myPageUrl);
    //due to demo page need to create account during this test
  await page.goto(myPageRegisterUrl);
  await expect(page).toHaveURL(myPageRegisterUrl);
  await page.fill('#FirstName', testUserFirstName); 
  await page.fill('#LastName', testUserLastName);
  await page.fill('#Email', testUserEmail);
  await page.fill('#Password', testUserPassword);
  await page.fill('#ConfirmPassword', testUserPassword);
  await page.locator("#register-button").click();

  const isUserVisible = await page.locator('xpath=.//div[@class=\'header-links\']/ul/li/a[@class=\'account\']').isVisible();

  //need to log out user as he has been logged in after registration
  if(isUserVisible==true)
    {
      await page.locator('xpath=.//a[@class=\'ico-logout\']').click();
    }
  await expect(page.locator('xpath=.//a[@class=\'ico-login\']')).toBeVisible();

  //login action
  await page.locator('xpath=.//a[@class=\'ico-login\']').click();
  await page.fill('#Email', testUserEmail);
  await page.fill('#Password', testUserPassword);
  await page.locator('xpath=.//input[@class=\'button-1 login-button\']').click();
  //check if user has been logged and is on proper account
  await expect(page.locator('xpath=.//div[@class=\'header-links\']/ul/li/a[@class=\'account\']')).toHaveText(testUserEmail);
  //page change and back to main one to check if user is still logged
  await page.goto('https://www.bing.com/');
  await page.goto(myPageUrl);
  await expect(page.locator('xpath=.//div[@class=\'header-links\']/ul/li/a[@class=\'account\']')).toHaveText(testUserEmail);
  //logout
  await page.locator('xpath=.//a[@class=\'ico-logout\']').click();
  await expect(page.locator('xpath=.//a[@class=\'ico-login\']')).toBeVisible();
});

test('3. Product Discovery — Path A (Search + Filter)', async ({ page }) => {
  /*
  3. Product Discovery — Path A (Search + Filter)
  • Use search to find products related to “electronics”.
  • Apply available filters to narrow results to a specific range (e.g., price range or any range-based filter present in the UI).
  • Verify that displayed products match the search criteria and applied filters(handle edge cases such as 0 results).
  */
  await registerAndLog(page,myPageRegisterUrl,testUserFirstName, testUserLastName,testUserEmail,testUserPassword);// moved reg and log to helper, to be faster. Not changeing for now in previous tests
  await expect (page.locator('xpath=.//div[@class=\'header-links\']/ul/li/a[@class=\'account\']')).toBeVisible();
  
  await searchForItems(page,'Electronics');
  await searchForItems(page,'phone');
  //search with additinal filter added to price
  await searchForItemsWithFilter(page,'Electronic','10'); //there are no data connected to 'electronics' in this db, so this test is chacking 0 resuls case and msg for it
  await searchForItemsWithFilter(page,'phone','10'); // there shoule be 4 items as result, narrowed to 2 by filter
});

test('4. Product Discovery — Path B (Browse / Category / Featured', async ({ page }) => {
  /*
  4. Product Discovery — Path B (Browse / Category / Featured)
  • Reach a product via a different navigation path than search (e.g., category listing, featured products, recommendations).
  • Open a product details page.
  */
  await registerAndLog(page,myPageRegisterUrl,testUserFirstName, testUserLastName,testUserEmail,testUserPassword);// moved reg and log to helper, to be faster. Not changeing for now in previous tests
  await findMenuElemMoveToIt(page,"Electronics");
  await findMenuElemMoveToItClick(page,"Cell phones");
  await productSearchOpenProductIfOneOrMoreAndCheck(page);  
});


test('5. Add to Cart', async ({ page }) => {
  /*
  5. Add to Cart
  • Add a product to the cart (from either path).
  • Verify the cart updates correctly with the selected item (e.g., name, price,quantity).
  */
  await registerAndLog(page,myPageRegisterUrl,testUserFirstName, testUserLastName,testUserEmail,testUserPassword);
  await findMenuElemMoveToIt(page,"Electronics");
  await findMenuElemMoveToItClick(page,"Cell phones");
  await addProductToCartFromMainSearch(page,2);
  await addProductToCartFromMainSearch(page,2); // to check if cart counter properly checked with next steps

});

test('6. Cart Mutations', async ({ page }) => {
  /*
  6. Cart Mutations
  • Update the cart (change quantity OR remove an item).
  • Verify totals update correctly.
  */
  await registerAndLog(page,myPageRegisterUrl,testUserFirstName, testUserLastName,testUserEmail,testUserPassword);
  
  await checkCartTotals(page);

  await findMenuElemMoveToIt(page,"Electronics");
  await findMenuElemMoveToItClick(page,"Cell phones");
  await addProductToCartFromMainSearch(page,2);
  await findMenuElemMoveToIt(page,"Computers");
  await findMenuElemMoveToItClick(page,"Notebooks");
  await addProductToCartFromMainSearch(page,3);
  //await goToMyCart(page);
  await checkCartTotals(page);
  await UpdateCartItemsQtyAndCheckTotals(page,3);

});

test('7. Coupon / Discount', async ({ page }) => {
  /*
  7. Coupon / Discount (if available)
  • Apply a coupon/promo code (valid or invalid).
  • Verify the expected outcome (discount applied or validation message).
  */
  await registerAndLog(page,myPageRegisterUrl,testUserFirstName, testUserLastName,testUserEmail,testUserPassword);
  await findMenuElemMoveToIt(page,"Electronics");
  await findMenuElemMoveToItClick(page,"Cell phones");
  await addProductToCartFromMainSearch(page,2);
  await checkCartTotals(page);
  await addDiscount(page,"GIFT10",false);
  await addDiscount(page,"SUMMER20",false);

});
