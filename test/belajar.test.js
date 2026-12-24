const { Builder, By, until } = require("selenium-webdriver");
const assert = require("assert");

describe("Belajar Bareng Web UI Automation", function () {
  let driver;

  before(async function () {
    driver = await new Builder().forBrowser("chrome").build();
    await driver.manage().window().maximize();
  });

  after(async function () {
    if (driver) await driver.quit();
  });

  it("Login with valid credentials", async function () {
    await driver.get("https://belajar-bareng.onrender.com/");

    await driver
      .wait(until.elementLocated(By.id("username")), 5000)
      .sendKeys("belajarbareng");
    await driver.findElement(By.id("password")).sendKeys("belajarbareng");
    await driver.findElement(By.id("sign-in-submit")).click();

    await driver.wait(until.urlContains("/users"), 5000);
    const heading = await driver.wait(
      until.elementLocated(By.xpath("//*[contains(text(), 'List Users')]")),
      5000
    );

    assert.strictEqual(await heading.isDisplayed(), true);
  });

  it("Add a new user", async function () {
    const username = "AuraQAtess"; // max 10 karakter
    const age = "22";

    const existingInputs = await driver.findElements(By.id("add-username"));
    if (existingInputs.length === 0) {
      const addNav = await driver.wait(
        until.elementLocated(
          By.xpath(
            "//*[self::button or self::a][contains(translate(normalize-space(.), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), 'add')]"
          )
        ),
        5000
      );
      await addNav.click();
    }

    const addUserInput = await driver.wait(
      until.elementLocated(By.id("add-username")),
      7000
    );
    await addUserInput.sendKeys(username);
    await driver.findElement(By.id("add-user-age")).sendKeys(age);
    await driver.findElement(By.id("submit-new-user")).click();

    try {
      await driver.wait(until.alertIsPresent(), 2000);
      await driver.switchTo().alert().accept();
    } catch (e) {}

    const listBtn = await driver.findElements(By.id("add-user-list-button"));
    if (listBtn.length > 0) await listBtn[0].click();

    // Cari semua elemen yang mengandung username dan ambil yang benar-benar tampil
    let foundVisible = false;
    await driver.wait(async function () {
      const els = await driver.findElements(
        By.xpath(`//*[contains(text(), '${username}')]`)
      );
      for (const el of els) {
        try {
          if (await el.isDisplayed()) {
            await driver.executeScript(
              "arguments[0].scrollIntoView({block:'center'});",
              el
            );
            foundVisible = true;
            return true;
          }
        } catch (err) {}
      }
      return false;
    }, 7000);

    if (!foundVisible) {
      const bodyText = await driver.findElement(By.tagName("body")).getText();
      console.log("DEBUG URL:", await driver.getCurrentUrl());
      console.log("DEBUG BODY TEXT:\n", bodyText);
    }

    assert.strictEqual(foundVisible, true);
  });
});
