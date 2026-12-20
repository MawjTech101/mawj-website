import assert from "node:assert/strict";
import { test } from "node:test";
import { articleHtml, metaContent, pageTitle } from "../src/lib/article.ts";
import { fetchPublicPage, isPrivateAddress } from "../src/lib/safe-fetch.ts";
import { isAllowedPath, pictureType } from "../src/lib/upload-rules.ts";

test("an upload can only go where pictures of projects live", () => {
  assert.ok(isAllowedPath("images/portfolio/plant-ai/thumb-1766240000000.png"));
  assert.ok(isAllowedPath("images/portfolio/plant-ai/gallery/img-1766240000000-2.webp"));
  for (const path of [
    "",
    "index.html",
    "images/team/founder.png",
    "images/portfolio/../../secret.png",
    "images/portfolio/a/b/c.png",
    "images/portfolio/plant-ai/page.html",
    "images/portfolio/plant-ai/drawing.svg",
    "images/portfolio/plant-ai/thumb.png.html",
    "/images/portfolio/plant-ai/thumb.png",
  ]) {
    assert.equal(isAllowedPath(path), false, path);
  }
});

test("a picture is known by its bytes, not by its name", () => {
  const bytes = (text: string) => new Uint8Array([...text].map((char) => char.charCodeAt(0)));
  assert.equal(pictureType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), "image/jpeg");
  assert.equal(pictureType(bytes("\u0089PNG\r\n")), "image/png");
  assert.equal(pictureType(bytes("GIF89a")), "image/gif");
  assert.equal(pictureType(bytes("RIFF1234WEBPVP8 ")), "image/webp");
  assert.equal(pictureType(bytes("\0\0\0 ftypavif")), "image/avif");
  assert.equal(pictureType(bytes("<svg onload=alert(1)>")), null);
  assert.equal(pictureType(bytes("<!DOCTYPE html>")), null);
  assert.equal(pictureType(new Uint8Array()), null);
});

test("addresses inside a network are private", () => {
  for (const address of [
    "127.0.0.1", "10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0",
    "224.0.0.1", "::1", "::", "fd00::1", "fe80::1", "::ffff:127.0.0.1", "not an address",
  ]) {
    assert.equal(isPrivateAddress(address), true, address);
  }
  for (const address of ["8.8.8.8", "172.32.0.1", "193.0.0.1", "2606:4700::1111"]) {
    assert.equal(isPrivateAddress(address), false, address);
  }
});

test("only plain https addresses on the public internet are fetched", async () => {
  for (const address of [
    "http://example.com",
    "file:///etc/passwd",
    "https://127.0.0.1/",
    "https://[::1]/",
    "https://localhost/",
    "https://example.com:8443/",
    "https://user:password@example.com/",
    "https://2130706433/", // 127.0.0.1 written as one number
  ]) {
    await assert.rejects(fetchPublicPage(address), address);
  }
});

test("an imported article keeps its text and loses everything that runs", () => {
  const page = `<html><body><nav>Menu</nav><article class="x">
    <h1 onclick="steal()">Title</h1><p style="color:red">One <b>bold</b> and <i>slanted</i> word.</p>
    <script>steal()</script><img src="https://example.com/a.png" onerror="steal()" alt='A "leaf"'>
    <img src="javascript:steal()"><a href="javascript:steal()">bad</a> <a href="https://example.com/?a=1&b=2">good</a>
    <iframe src="https://example.com"></iframe><div><p>Two</p></div></article></body></html>`;
  const html = articleHtml(page);
  assert.doesNotMatch(html, /onclick|onerror|javascript:|script|iframe|style=|class=|steal|Menu/);
  assert.match(html, /<h1>Title<\/h1>/);
  assert.match(html, /One <strong>bold<\/strong> and <em>slanted<\/em> word\./);
  assert.match(html, /<img src="https:\/\/example\.com\/a\.png" alt="A &quot;leaf&quot;">/);
  assert.match(html, /<a>bad<\/a> <a href="https:\/\/example\.com\/\?a=1&b=2">good<\/a>/);
  assert.match(html, /<p>Two<\/p>/);
});

test("half a tag at the end does not come back to life", () => {
  assert.equal(articleHtml('<article><p>Text</p><img src="https://example.com/a.png" onerror="steal()"</article>').includes("onerror"), false);
  assert.equal(articleHtml("<scr<script>ipt>steal()</script>").includes("<script"), false);
});

test("title and description come from the head of the page", () => {
  const page = `<title> A page </title><meta content="Said first" property="og:description"><meta name="author" content="Sham">`;
  assert.equal(pageTitle(page), "A page");
  assert.equal(metaContent(page, "og:description"), "Said first");
  assert.equal(metaContent(page, "author"), "Sham");
  assert.equal(metaContent(page, "og:image"), "");
});
