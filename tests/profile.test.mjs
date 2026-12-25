import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import * as onboarding from "../lib/onboarding.ts";

const require = createRequire(new URL("../components/Preview.tsx", import.meta.url));
const source = ts.transpileModule(readFileSync(new URL("../components/Preview.tsx", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
}).outputText;
const profile = {
  username: "miladtsx", avatar: "", web2Items: [],
  web3Items: [{ icon: "/icons/chains/eth.svg", walletAddress: "0x1111111111111111111111111111111111111111" }],
};

function render({ origin = "https://dtip.example", selection = "", isPreview = false, data = profile } = {}) {
  const codes = [];
  let state = 0;
  const module = { exports: {} };
  const mocks = {
    react: { ...React, useEffect() {}, useState: () => [state++ === 0 ? origin : selection, () => {}] },
    "@/context/GlobalStateContext": { useGlobalState: () => ({ userProfile: data }) },
    "@/lib/onboarding": onboarding,
    "./Preview.module.css": { __esModule: true, default: {} },
    "./ui/copyButton": { CopyButton: ({ title, textToCopy }) => React.createElement("button", { "data-copy": textToCopy }, title) },
    "./ui/label": { Label: "label" },
    "./ui/info": { InfoTip: ({ children }) => React.createElement("span", null, children) },
    "next/link": { __esModule: true, default: "a" },
    "next/image": { __esModule: true, default: "img" },
    "qrcode.react": { QRCodeSVG: props => {
      codes.push(props);
      return React.createElement(require("qrcode.react").QRCodeSVG, props);
    } },
  };
  runInNewContext(source, { URL, exports: module.exports, module, require: name => mocks[name] ?? require(name) });
  const html = renderToStaticMarkup(React.createElement(module.exports.default, { isPreview, profile: data }));
  return { codes, html };
}

test("public profile shows a scannable profile URL independently of network selection", () => {
  const { codes, html } = render();
  assert.equal(codes.length, 1);
  assert.equal(codes[0].value, "https://dtip.example/miladtsx");
  assert.equal(codes[0].marginSize, 4);
  assert.match(html, /<svg[^>]*height="192"/);
  assert.match(html, /Scan to open this profile/);
  assert.match(html, /data-copy="https:\/\/dtip.example\/miladtsx"/);
  assert.match(html, /url=https%3A%2F%2Fdtip.example%2Fmiladtsx/);
});

test("receiving address QR stays distinct from the profile QR", () => {
  const { codes, html } = render({ selection: "0" });
  assert.deepEqual(codes.map(code => code.value), [profile.web3Items[0].walletAddress, "https://dtip.example/miladtsx"]);
  assert.match(html, /Ethereum only/);
  assert.match(html, /Scan receiving address/);
});

test("no relative profile QR or sharing links render before the origin is ready", () => {
  const { codes, html } = render({ origin: "" });
  assert.equal(codes.length, 0);
  assert.doesNotMatch(html, /data-copy|twitter.com\/share/);
  assert.match(html, /Preparing profile link/);
});

test("draft previews omit public sharing and unsupported networks omit address QR", () => {
  assert.equal(render({ isPreview: true }).codes.length, 0);
  const data = { ...profile, web3Items: [{ ...profile.web3Items[0], icon: "/icons/chains/unknown.svg" }] };
  const { codes, html } = render({ data, selection: "0" });
  assert.equal(codes.length, 1);
  assert.equal(codes[0].value, "https://dtip.example/miladtsx");
  assert.match(html, /cannot identify safely/);
});

test("unsafe published links stay hidden while email links remain usable", () => {
  const data = { ...profile, web2Items: [
    { iconUrl: "/icons/social/email.svg", fullURL: "mailto:milad@example.com" },
    { iconUrl: "/icons/social/email.svg", fullURL: "javascript:alert(1)" },
  ] };
  const { html } = render({ data });
  assert.match(html, /href="mailto:milad@example.com"/);
  assert.doesNotMatch(html, /javascript:/);
});
