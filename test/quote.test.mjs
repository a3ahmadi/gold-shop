import test from 'node:test';
import assert from 'node:assert/strict';
import {parseQuote,makeQuoteReader} from '../quote.mjs';

const market={current:{geram18:{p:'100,000,000',ts:'2025-01-01 09:30:00'}}};
const time=Date.parse('2025-01-01T06:00:00Z');

test('converts TGJU rials to tomans and reads the Tehran timestamp',()=>{
  assert.deepEqual(parseQuote(market),{toman:10000000,time});
});

test('rejects missing data, invalid prices and invalid timestamps',()=>{
  for (const bad of [null,{}, {p:'0',ts:market.current.geram18.ts},{p:'NaN',ts:market.current.geram18.ts},{p:'100000',ts:'x'}]) {
    assert.throws(()=>parseQuote({current:{geram18:bad}}));
  }
});

test('shares pending requests and flags stale quotes during an outage',async()=>{
  let now=time, requests=0;
  const quote=makeQuoteReader(async()=>{
    requests++;
    if (requests>1) throw Error('offline');
    return {ok:true,json:async()=>market};
  },()=>now);
  const fresh={toman:10000000,time,stale:false};
  assert.deepEqual(await Promise.all([quote(),quote()]),[fresh,fresh]);
  now+=20000;
  assert.deepEqual(await quote(),fresh);
  assert.equal(requests,1);
  now+=40000;
  assert.deepEqual(await quote(),{...fresh,stale:true});
  assert.equal(requests,2);
});

test('does not invent a price on cold start or accept a future quote',async()=>{
  assert.equal(await makeQuoteReader(async()=>({ok:false}))(),undefined);
  assert.equal(await makeQuoteReader(async()=>({ok:true,json:async()=>market}),()=>time-3600000)(),undefined);
});
