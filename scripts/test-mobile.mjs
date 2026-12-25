import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import { defaultSiteContent } from "../lib/site-content.mjs";
import { contentStore, updateContent } from "../lib/site-content.server.mjs";
import { siteUrl } from "../lib/public-pages.mjs";

async function checkWidth(page) {
  const metrics = await page.evaluate(() => ({
    viewport: window.innerWidth,
    content: document.documentElement.scrollWidth,
  }));
  assert.ok(metrics.content <= metrics.viewport + 1, page.url() + " " + JSON.stringify(metrics));
}

async function loaded(image) {
  await image.scrollIntoViewIfNeeded();
  await image.evaluate(element => element.decode());
  assert.ok(await image.evaluate(element => element.naturalWidth > 0));
}

async function swipeLeft(page, image) {
  const box = await image.boundingBox();
  const cdp = await page.context().newCDPSession(page);
  const point = x => ({ x: box.x + box.width * x, y: box.y + box.height / 2 });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point(0.8)] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [point(0.2)] });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await cdp.detach();
}

async function capture(page, name) {
  const directory = process.env.FIXTURE_SCREENSHOTS;
  if (!directory) return;
  await mkdir(directory, { recursive: true });
  await page.screenshot({ path: join(directory, name + ".png"), animations: "disabled" });
}

async function checkViewport(browser, origin, width, height, username, password) {
  const mobile = width < 1000;
  const page = await browser.newPage({
    viewport: { width, height }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1,
    reducedMotion: width === 390 ? "no-preference" : "reduce", locale: "zh-CN",
  });
  page.setDefaultTimeout(12000);
  const errors = [];
  const photos = new Set();
  page.on("pageerror", error => errors.push(error.message));
  page.on("response", response => {
    if (response.request().resourceType() !== "image") return;
    if (response.status() >= 400) errors.push(response.status() + " " + response.url());
    const src = decodeURIComponent(response.url());
    if (/photography\/(architecture|nature)/.test(src)) photos.add(src);
  });
  const button = name => page.getByRole("button", { name, exact: true });
  const gallery = page.getByRole("region", { name: "摄影展播" });
  const image = gallery.locator("img");
  await page.goto(origin);
  assert.equal(await page.locator('link[rel="canonical"]').evaluate(link => link.href), siteUrl + "/");
  assert.ok(await page.locator('meta[property="og:image"]').count());
  assert.ok(await page.locator('link[rel="icon"]').count());
  await page.locator(".hero img").evaluate(el => el.decode());
  await checkWidth(page);
  await capture(page, "home-" + width);
  assert.ok(photos.size <= 1, "Only the current slide may load initially");
  await loaded(page.locator(".paper-image img"));
  await capture(page, "research-" + width);
  const photographyLink = page.locator('.hero a[href="#photography"]');
  if (mobile) await photographyLink.tap();
  else await photographyLink.click();
  await loaded(image);
  await checkWidth(page);
  assert.equal(photos.size, 1);
  assert.ok((await image.getAttribute("srcset")).includes("640w"));
  assert.ok(await gallery.locator("label").evaluate(el => el.clientWidth >= el.scrollWidth));
  await capture(page, "photos-" + width);
  const chooser = page.getByRole("combobox", { name: "选择作品" });
  assert.equal(await chooser.locator("option").count(), defaultSiteContent.photos.length);
  if (width === 390) {
    await button("暂停展播").waitFor();
    await gallery.getByRole("img", { name: defaultSiteContent.photos[1].caption }).waitFor();
    await button("暂停展播").click();
    await chooser.selectOption("0");
  } else {
    await button("自动展播").waitFor();
  }
  if (mobile) await swipeLeft(page, image);
  else await button("下一张").click();
  await gallery.getByRole("img", { name: defaultSiteContent.photos[1].caption }).waitFor();
  await loaded(image);
  await button("上一张").click();
  await button("上一张").press("ArrowLeft");
  assert.equal(await chooser.inputValue(), String(defaultSiteContent.photos.length - 1));
  await chooser.selectOption("6"); // Portrait orientation
  await loaded(image);
  await button("全屏查看").click();
  const dialog = page.getByRole("dialog", { name: "摄影大图" });
  await loaded(dialog.locator("img"));
  assert.equal(await dialog.locator("img").evaluate(el => getComputedStyle(el).objectFit), "contain");
  await capture(page, "fullscreen-" + width);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
  await image.waitFor();
  await button("全屏查看").waitFor();
  assert.equal(await chooser.inputValue(), "7");
  await page.getByRole("navigation").getByText("工具", { exact: true }).click();
  await page.waitForURL(origin + "/tools");
  await checkWidth(page);
  assert.equal(await page.locator('a[href="/lab"]').count(), 1);
  await page.locator('a[href="/timer"]').click();
  await page.waitForURL(origin + "/timer");
  await checkWidth(page);
  const status = page.getByText("准备就绪", { exact: true });
  assert.ok((await status.boundingBox()).height < 24, "Timer status must stay on a single line");
  await capture(page, "timer-" + width);
  await page.getByRole("tab", { name: "正计时" }).click();
  await button("开始").click();
  await button("记录中间时间").click();
  await button("暂停").click();
  assert.equal(await page.locator("ol li").count(), 1);
  await button("重置").click();
  await page.getByRole("tab", { name: "倒计时" }).click();
  await page.getByRole("slider").fill("60");
  assert.equal(await page.getByLabel("小时", { exact: true }).inputValue(), "01");
  assert.equal(await page.getByLabel("毫秒", { exact: true }).count(), 0);
  await page.getByRole("slider").fill("1");
  await page.getByLabel("毫秒", { exact: true }).waitFor();
  await page.goto(origin + "/lab");
  await page.waitForURL(/\/admin\/login/);
  await checkWidth(page);
  if (width === 390) {
    await page.goto(origin + "/admin/site");
    await page.locator("#admin-username").fill(username);
    await page.locator("#admin-password").fill(password);
    await page.locator('form button[type="submit"]').click();
    await page.waitForURL(origin + "/admin/site");
    await page.getByText("上传照片", { exact: true }).first().waitFor();
    await checkWidth(page);
    await page.goto(origin + "/admin/passkeys");
    await page.getByRole("heading", { name: "通行密钥", exact: true }).waitFor();
    await checkWidth(page);
  }
  assert.deepEqual(errors, []);
  console.log("PASS", width, height, "gallery, responsive images, navigation, timer and login");
  await page.close();
}

export async function runBrowserTests(origin, testDir, username, password) {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined });
  try {
    console.log("Chromium", browser.version());
    for (const [width, height] of [[320, 640], [390, 844], [430, 932], [768, 1024], [1440, 900]]) {
      await checkViewport(browser, origin, width, height, username, password);
    }
    const store = contentStore({ SITE_CONTENT_LOCAL_DIR: join(testDir, "site") });
    const page = await browser.newPage({
      viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, reducedMotion: "reduce",
    });
    await page.goto(origin);
    page.setDefaultTimeout(12000);
    const image = page.locator("#photography img");
    for (const [i, photo] of defaultSiteContent.photos.entries()) {
      await page.getByRole("combobox", { name: "选择作品" }).selectOption(String(i));
      await loaded(image);
      assert.equal(await image.getAttribute("alt"), photo.caption);
      assert.ok(await image.evaluate(el => el.currentSrc.includes("/_next/image?")));
    }
    console.log("PASS", defaultSiteContent.photos.length, "built-in images served and decoded at mobile size");
    const content = structuredClone(defaultSiteContent);
    content.photos = [{ ...content.photos[0], caption: "长标题".repeat(65) }];
    const saved = await updateContent(store, { action: "publish", revision: null, content });
    // The framework can retry an early failure when hydration attaches its error handler.
    const firstPhoto = /_next\/image.*hunan_university_stone_sign/;
    await page.route(firstPhoto, route => route.abort());
    await page.goto(origin);
    await page.locator("#photography").scrollIntoViewIfNeeded();
    const retry = page.getByRole("button", { name: "重试" });
    await retry.waitFor();
    await page.unroute(firstPhoto);
    await retry.click();
    await loaded(page.locator("#photography img"));
    await checkWidth(page);
    assert.equal(await page.getByLabel("下一张").count(), 0);
    content.photos = [];
    content.papers = [];
    await updateContent(store, { action: "publish", revision: saved.revision, content });
    await page.reload();
    await page.getByText("暂无公开摄影作品。").waitFor();
    await page.getByText("暂无公开论文。").waitFor();
    console.log("PASS 375px image retry, single image, long caption, empty gallery and no papers");
  } finally {
    await browser.close();
  }
}
