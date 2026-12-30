'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { MESSAGE } = require('triple-beam');

const getLogger = require('../../utility/logger.js');

test('getLogger: 라벨이 달라도 로그 파일(transport)은 하나만 열어서 같이 쓴다', () =>
{
  const first = getLogger('First');
  const second = getLogger('Second');

  assert.equal(first.transports.length, second.transports.length);
  first.transports.forEach((transport, index) => assert.equal(transport, second.transports[index]));
});

test('getLogger: 로그마다 자기 라벨이 찍힌다', (t) =>
{
  const [file_transport] = getLogger('First').transports;
  const messages = [];
  t.mock.method(file_transport, 'log', (info, callback) => { messages.push(info[MESSAGE]); callback(); });

  getLogger('First').info('hello');
  getLogger('Second').warn('world');
  getLogger().info('no label');

  assert.match(messages[0], /\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} \[info\] \[First\].* : hello$/);
  assert.match(messages[1], /\[warn\] \[Second\].* : world$/);
  assert.match(messages[2], /\[info\] \[default\].* : no label$/);
});
