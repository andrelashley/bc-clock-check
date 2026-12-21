import assert from 'node:assert/strict';
import { test } from 'node:test';
import { comparisonDate, getComparisons, regions } from '../src/data/clockData.ts';

const region = (id) => {
  const value = regions.find((item) => item.id === id);
  assert.ok(value, `Missing region: ${id}`);
  return value;
};

const values = (id, date) =>
  Object.fromEntries(getComparisons(region(id), date).map(({ city, value }) => [city, value]));

test('the three supported regions have the expected fixed offsets and November 2026 answers', () => {
  assert.deepEqual(regions.map(({ id, utcOffset, zoneLabel, answer }) => ({ id, utcOffset, zoneLabel, answer })), [
    { id: 'most-bc', utcOffset: -7, zoneLabel: 'UTC-7', answer: 'No.' },
    { id: 'northeastern-bc', utcOffset: -7, zoneLabel: 'UTC-7', answer: 'No.' },
    { id: 'east-kootenay-golden', utcOffset: -6, zoneLabel: 'UTC-6', answer: 'No.' },
  ]);
});

test('default comparisons are anchored to November 1, 2026', () => {
  assert.equal(comparisonDate.toISOString(), '2026-11-01T20:00:00.000Z');
  const expected = { Seattle: '-1 hr', Calgary: '+1 hr', Toronto: '+2 hr', London: '+7 hr' };
  assert.deepEqual(values('most-bc'), expected);
  assert.deepEqual(values('northeastern-bc'), expected);
});

test('East Kootenay / Golden is one hour ahead of most B.C. and matches Calgary', () => {
  assert.deepEqual(values('east-kootenay-golden'), {
    Seattle: '-2 hr', Calgary: 'Same', Toronto: '+1 hr', London: '+6 hr',
  });
});

test('seasonal comparisons use the selected date while B.C. and Calgary stay fixed', () => {
  const summer = new Date('2027-07-01T20:00:00Z');
  assert.deepEqual(values('most-bc', summer), {
    Seattle: 'Same', Calgary: '+1 hr', Toronto: '+3 hr', London: '+8 hr',
  });
  assert.deepEqual(values('east-kootenay-golden', summer), {
    Seattle: '-1 hr', Calgary: 'Same', Toronto: '+2 hr', London: '+7 hr',
  });
});

test('comparison labels distinguish same time, singular/plural hours and direction', () => {
  const lookup = Object.fromEntries(getComparisons(region('east-kootenay-golden')).map(({ city, text }) => [city, text]));
  assert.deepEqual(lookup, {
    Seattle: 'Seattle is 2 hours behind',
    Calgary: 'Calgary is the same time',
    Toronto: 'Toronto is 1 hour ahead',
    London: 'London is 6 hours ahead',
  });
});
