import { test } from "node:test";
import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import { defaultSiteContent, isFeaturedPaper, photoUrl, withUpdatedDefaults } from "../lib/site-content.mjs";
import { validateSiteContent } from "../lib/site-content.server.mjs";

const oldPaper = {
  id: "original-jacs", title: "JACS 代表性论文", authors: "", venue: "", year: "",
  summary: "点击进入期刊页面，查看论文摘要与完整内容。",
  link: "https://pubs.acs.org/doi/10.1021/jacs.5c17758",
};
const previous = {
  intro: "你好，我是 Carry。这里收录我的科研探索、文字思考与摄影作品，也记录我理解世界的方式。",
  photos: defaultSiteContent.photos, papers: [oldPaper],
};

test("完整保留原站照片及顺序，更新未编辑的公开题录和简介", async () => {
  const input = structuredClone(previous);
  const updated = withUpdatedDefaults(input);
  assert.deepEqual(input, previous);
  assert.deepEqual(updated, defaultSiteContent);
  assert.deepEqual(validateSiteContent(updated), updated);
  assert.equal(updated.photos.length, 29);
  assert.equal(updated.papers.length, 1);
  assert.equal(updated.papers[0].link, oldPaper.link);
  assert.match(updated.papers[0].authors, /^Fu Zeng/);
  for (const photo of updated.photos) await access(new URL("../public" + photoUrl(photo), import.meta.url));
});

test("不覆盖自定义内容或重新添加移除的论文，不在其他论文上展示原封面", () => {
  const edited = { ...oldPaper, authors: "编辑后的署名" };
  const replacement = { ...oldPaper, link: "https://example.org/article" };
  const content = { intro: "自定义简介", papers: [edited], photos: [...previous.photos].reverse() };
  assert.deepEqual(withUpdatedDefaults(content), content);
  assert.equal(isFeaturedPaper(replacement), false);
  assert.deepEqual(withUpdatedDefaults({ ...content, papers: [replacement] }).papers, [replacement]);
  assert.deepEqual(withUpdatedDefaults({ ...content, papers: [] }).papers, []);
});

test("公开照片路径不含后台预览参数", () => {
  const photo = { asset: "e".repeat(64) };
  assert.equal(photoUrl(photo), "/api/site-media/" + photo.asset);
  assert.equal(photoUrl(photo, true), photoUrl(photo) + "?preview=1");
});
