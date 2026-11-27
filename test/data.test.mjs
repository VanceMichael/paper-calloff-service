import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

async function source(name) {
  return JSON.parse(await readFile(new URL(`../fixtures/${name}.json`, import.meta.url), 'utf8'));
}

test('外仓实物、叫料和分次过磅用同一纸卷号串接', async () => {
  const [orders, supply, rates, partner] = await Promise.all(
    ['calloffs', 'supply', 'contract-rates', 'partner'].map(source));
  for (const update of partner.feeds.loading) {
    assert.ok(orders.some((x) => x.order === update.order));
    assert.ok(update.rolls.every((roll) => supply.some((x) => x.roll === roll && x.warehouse === update.warehouse)));
  }
  for (const receipt of partner.feeds.receiving) {
    assert.ok(partner.feeds.loading.some((x) => x.order === receipt.order && x.rolls.includes(receipt.roll)));
    assert.ok(Number.isSafeInteger(receipt.weighedKg));
  }
  assert.ok(rates.some((row) => rates.some((other) => other.rate === row.rate && other.revision !== row.revision)));

});
