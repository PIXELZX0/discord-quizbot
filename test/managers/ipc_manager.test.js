'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const ipc_manager = require('../../quizbot/managers/ipc_manager');
const option_system = require('../../quizbot/quiz_option/quiz_option.js');

test('OPTION_UPDATED: 이 클러스터가 담당하는 서버의 옵션만 다시 불러온다', (t) =>
{
  const load_mock = t.mock.method(option_system, 'loadOptionDataList', async () => undefined);

  let onMessage = undefined;
  ipc_manager.initialize({
    guilds: { cache: new Map([['guild_1', {}]]) },
    cluster: { on: (_event, handler) => { onMessage = handler; } },
  });

  onMessage({ ipc_message_type: ipc_manager.IPC_MESSAGE_TYPE.OPTION_UPDATED, guild_id: 'guild_1' });
  onMessage({ ipc_message_type: ipc_manager.IPC_MESSAGE_TYPE.OPTION_UPDATED, guild_id: 'other_cluster_guild' });

  assert.deepEqual(load_mock.mock.calls.map((call) => call.arguments), [[['guild_1']]]);
});
