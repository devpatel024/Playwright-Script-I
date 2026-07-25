import { test, expect } from '@playwright/test';
import mysql from 'mysql2/promise';


test("End To End Testing", async ({ browser }) => {

  const context = await browser.newContext({ // This is login function for admin panel
    httpCredentials: {
      username: 'gadgetsgallery',
      password: 'beingdisciplined'
    }
  });

  const page = await context.newPage();

  await page.goto("http://122.170.14.195:8080/uth/gadgetsgallery/catalog/admin");

  console.log("STEP 1 - Login In Admin Panel & Get The Product Page")
  // No need to fill username/password — Basic Auth is handled automatically above that's why commented below part
  // If the auth using server so we use http method and if normal so we use like below direct xpath

  await page.locator("//*[text()='Catalog']").click();

  // Tells Playwright to pause and wait for an element to appear before running the next code line
  await page.locator("//*[text()='Categories/Products']").waitFor();
  await page.locator("//*[text()='Categories/Products']").click();


  console.log("STEP 2 - Create a new product");

  await page.locator("//*[text()='New Product']").click();
  await page.locator("//input[@name='products_date_available']").fill("2026-07-24");
  await page.locator("//input[@name='products_name[1]']").fill("Samsung Galaxy Z Fold8 Ultra");
  await page.locator("//input[@name='products_price']").fill("239999.00");
  await page.locator("//textarea[@name='products_description[1]']").fill("Highest Online Exchange Value — Pre-order all new Galaxy Z Fold8 Ultra | Z Fold8. Discover the premium foldable design. Folds slimmer, fits better—no bulk, all power. Side-by-side windows. Ultra.");
  await page.locator("//input[@name='products_quantity']").fill("24");
  await page.locator("//input[@name='products_model']").fill("Ultra");
  await page.locator("//input[@name='products_image']").setInputFiles("E:/downloads/Image.jpg");
  await page.locator("//input[@name='products_url[1]']").fill("https://www.samsung.com/in/smartphones/galaxy-z-fold8-ultra/buy/?cid=in_pd_search_google_f2h26-h8_pre-order_f2h26-prebook-sales-q326_text_na_1ur-466627l&utm_source=google&utm_medium=paid&utm_campaign=817970282765-24061399330-201067492440-kwd-2441607550076&utm_term=&gad_source=1&gad_campaignid=24061399330&gbraid=0AAAAADm5iQVtuD1ZRnLx1OCskqP7-Qi5e&gclid=CjwKCAjwmozTBhAeEiwAkEGZzvnpJFGGmle6_aFVDf6HN0_fvfouEbbrwSkYIn9ZeTjv7nXOxtSp2RoC6W4QAvD_BwE");
  await page.locator("")
  await page.locator("//input[@name='products_weight']").fill("215 grams");
  await page.locator("//*[text()='Save']").click();

  console.log("STEP 3 - Connect a DB and check if a product is created or not");

  // const connection = await mysql.createConnection({
  //   host: '127.0.0.1',
  //   user: 'root',
  //   password: '',
  //   database: 'gadgetsgallery'
  // });

  // const [dbData] = await connection.execute("select * from products_description");
  // await connection.end();

  // dbData.forEach(rows => {
  //   let prodText = rows.products_name;

  //   if (prodText === "Samsung Galaxy Z Fold8 Ultra") {
  //     console.log("Product has been inserted in the Database");
  //     break;
  //   }
  // });

  console.log("STEP 4 - To check if a product has been displayed or not at the User Panel");

  await page.goto("http://122.170.14.195:8080/uth/gadgetsgallery/catalog")

  let newProducts = await page.locator("//div[@id='content']//table//tbody//tr//a[2]").all();

  for (let product of newProducts) {
    let prodText1 = await product.textContent();

    if (prodText1 === "Samsung Galaxy Z Fold8 Ultra") {
      console.log("A Product has been displayed at the user panel.");
      await product.click();
      break;

    }
  };

  console.log("STEP 5 - Checkout and Payment");

  await page.locator("#tdb1").click(); //Add To Cart Button
  await page.locator("input[name='cart_quantity[]']").clear();
  await page.locator("input[name='cart_quantity[]']").fill("2");
  await page.locator("#tdb1").click(); // Update Button

  await page.locator("#tdb2").click(); // Checkout Button
  await page.locator("input[name='email_address']").fill("dev.patelunicode@gmail.com");
  await page.locator("input[name='password']").fill("demo@unicode");
  await page.locator("input[name='password']").press("Enter");

  // Wait for the page to actually finish navigating/loading
  await page.waitForLoadState("networkidle"); // or "load"

  await page.locator("//textarea[@name='comments']").fill("I need my order ASAP");
  await page.locator("#tdb2").click(); // Continue Button Shipping Page
  await page.locator("//*[text()='Cash on Delivery']/parent::td/following-sibling::td/input").click();
  await page.locator("#tdb2").click(); // Continue Button On Payment Page
  await page.locator("#tdb1").click(); // Confirm Order Button


  //Exercise On Billing Information Page(Sum of the Sub Total & Flat Rate = Compare to Total)
  // I will do that exercise one main script will be done.....

  // // Sub Total
  // const subTotal = await page.locator("//div[@class='contentContainer']/div[2]//td[2]//td[2]").innerText();
  // // Flat Rate
  // const flatRate = await page.locator("//div[@class='contentContainer']/div[2]//td[2]//tr[2]/td[2]").innerText();
  // // Total
  // const totalDisplayedText = await page.locator("//*[@class='contentContainer']/div[2]//td[2]//tr[3]/td[2]").innerText();


  // const calculatedTotal = Number(subTotal.trim()) + Number(flatRate.trim());
  // const displayedTotal = Number(totalDisplayedText.trim());

  // if (calculatedTotal === displayedTotal) {
  //   console.log("Yes, Total is matched");
  // } else {
  //   console.log(`Not matched. Calculated: ${calculatedTotal}, Displayed: ${displayedTotal}`);
  // }

  // expect(calculatedTotal).toBe(displayedTotal);


  await expect(page.locator('text=Your Order Has Been Processed!')).toBeVisible(); // we can use toBeVisible for validation that our script working properly
  await page.locator("#tdb1").click(); // Continue Button On Order Success Page
  await page.locator("//*[text()='Log Off']").click();
  await page.locator("#tdb1").click(); // Continue Button On LogOff Page


  console.log("STEP 6 - Check If an Order has been generated");
  // If the url is not fetch by the server we need to add logic here like above to LOGIN in admin panel using the http credintials
  await page.waitForLoadState("networkidle"); // or "load"
  await page.goto("http://122.170.14.195:8080/uth/gadgetsgallery/catalog/admin");

  await page.locator("//div[@id='adminAppMenu']/h3[7]/a").click(); //Clicking on Orders Menu 
  await page.locator("//div[@id='adminAppMenu']/div[7]//a").waitFor();
  await page.locator("//div[@id='adminAppMenu']/div[7]//a").click();

  // Xpaths 
  //Demo Dev -->    //*[@id="contentText"]/table/tbody/tr[2]//table//table//tr[2]/td[1]/a
  //Price -->       //*[@id="contentText"]/table/tbody/tr[2]//table//table//tr[2]/td[2]


  let count = 2;
  let found = false;

  const maxRows = await page.locator(`//div[@id='contentText']/table/tbody/tr[2]//table//table[1]/tbody/tr`).count();

  while (count <= maxRows) {
    let buyerName = await page.locator(`//div[@id='contentText']/table/tbody/tr[2]//table//table[1]/tbody/tr[${count}]/td[1]`).innerText();
    let orderTotal = await page.locator(`//div[@id='contentText']/table/tbody/tr[2]//table//table[1]/tbody/tr[${count}]/td[2]`).innerText();

    let finalName = buyerName.trim();
    let finalTotal = orderTotal.trim();

    console.log(`Row ${count}: name="${finalName}" total="${finalTotal}"`); // 👈 debug line

    if (finalName === "Dev Patel" && finalTotal === "Rs.480,003.00") {
      console.log("Order has been generated and Testcase has been passed");
      found = true;
      break;
    }

    count++;
  }

});