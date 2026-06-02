const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  // Open the local desktop HTML file which loads the compiled UI
  const fileUrl = 'file://' + path.resolve(__dirname, 'packages/typing-master-desktop/index.html');
  await page.goto(fileUrl);
  
  // Wait a moment for React to render
  await page.waitForTimeout(2000);
  
  // Take screenshot of the main menu
  await page.screenshot({ path: 'screenshot_menu.png' });

  // Click Asteroid Blaster to see its UI
  const cards = await page.$$('.tm-hub-card');
  if (cards.length > 2) {
    await cards[2].click(); // Asteroid Blaster is index 2
    await page.waitForTimeout(1000);
    await page.screenshot({ path: 'screenshot_asteroid.png' });
  }

  await browser.close();
})();
