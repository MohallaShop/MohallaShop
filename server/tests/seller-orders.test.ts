import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

test('seller orders render real records and keep out-for-delivery distinct from delivered', async () => {
  const require = createRequire(import.meta.url);
  const source = readFileSync(new URL('../../seller/src/components/seller/SellerOrders.tsx', import.meta.url), 'utf8')
    .replace('from "react"', `from "${pathToFileURL(require.resolve('react')).href}"`)
    .replace('import { updateSellerOrderStatus } from "@seller/lib/sellerApi";', 'const updateSellerOrderStatus = async () => { throw new Error("No network writes in render tests"); };');
  const javascript = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.React } }).outputText;
  const { SellerOrders } = await import('data:text/javascript;base64,' + Buffer.from(javascript).toString('base64'));
  const empty = renderToStaticMarkup(React.createElement(SellerOrders, { orders: [] }));
  assert.match(empty, /No orders found/);
  const html = renderToStaticMarkup(React.createElement(SellerOrders, { orders: [{ id: 1, order_number: 'AUDIT-REAL', order_status: 'out_for_delivery', total: 0, payment_method: 'cod', items: [] }] }));
  const body = html.slice(html.indexOf('<tbody'), html.indexOf('</tbody>'));
  assert.match(body, /AUDIT-REAL/);
  assert.match(body, /Out for Delivery/);
  assert.doesNotMatch(body, />Delivered</);
  assert.doesNotMatch(body, /98765|350/);
});
