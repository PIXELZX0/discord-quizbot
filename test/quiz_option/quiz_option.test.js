'use strict';

//2026-08-12(UI 개선 2라운드 B-4 [P2], "기본값으로 초기화" 신설)로 quiz_option.js에 추가된
//getDefaultQuizOption()에 대한 회귀 테스트. 서버 설정 화면(server-setting-ui.ts)의 초기화 버튼이
//이 값을 그대로 신뢰하고 쓰므로, OptionStorage 생성자의 초기값과 항상 같은 shape을 유지해야 한다.

const test = require('node:test');
const assert = require('node:assert/strict');

const quiz_option = require('../../quizbot/quiz_option/quiz_option.js');
const db_manager = require('../../quizbot/managers/db_manager.js');

test('getDefaultQuizOption: OptionStorage 생성자의 초기값과 동일한 기본 옵션을 반환한다', () =>
{
  const default_option = quiz_option.getDefaultQuizOption();

  assert.deepEqual(default_option, {
    audio_play_time: 30000,
    hint_type: quiz_option.OPTION_TYPE.HINT_TYPE.VOTE,
    skip_type: quiz_option.OPTION_TYPE.SKIP_TYPE.VOTE,
    use_similar_answer: quiz_option.OPTION_TYPE.ENABLED,
    score_type: quiz_option.OPTION_TYPE.SCORE_TYPE.POINT,
    improved_audio_cut: quiz_option.OPTION_TYPE.ENABLED,
    use_message_intent: quiz_option.OPTION_TYPE.ENABLED,
    score_show_max: quiz_option.OPTION_TYPE.UNLIMITED,
    max_chance: quiz_option.OPTION_TYPE.UNLIMITED,
  });
});

test('getDefaultQuizOption: 반환값을 수정해도 다음 호출 결과에 영향을 주지 않는다(매번 새 객체)', () =>
{
  const first = quiz_option.getDefaultQuizOption();
  first.audio_play_time = 999;

  const second = quiz_option.getDefaultQuizOption();

  assert.equal(second.audio_play_time, 30000);
});


test('loadOptionDataList: 쿼리 한 번으로 여러 서버의 저장된 옵션을 불러오고, 저장된 값이 없는 서버는 건드리지 않는다', async (t) =>
{
  const saved_row = { ...quiz_option.getDefaultQuizOption(), audio_play_time: 60000, hint_type: '주최자             ' };
  const select_mock = t.mock.method(db_manager, 'selectOptionList', async () => ({ rows: [{ guild_id: 'load_1', ...saved_row }] }));
  const update_mock = t.mock.method(db_manager, 'updateOption', async () => undefined);

  await quiz_option.loadOptionDataList(['load_1', 'load_2']);

  assert.equal(select_mock.mock.callCount(), 1);
  assert.deepEqual(select_mock.mock.calls[0].arguments[0], ['load_1', 'load_2']);

  assert.deepEqual(quiz_option.getOptionData('load_1').quiz, { ...saved_row, hint_type: '주최자' }); // char(16) 공백 제거
  assert.deepEqual(quiz_option.getOptionData('load_2').quiz, quiz_option.getDefaultQuizOption());

  assert.equal(update_mock.mock.callCount(), 0); // 조회만으로는 DB에 저장하지 않는다
});

test('getOptionStorage: 아직 불러오지 않은 서버를 조회해도 저장된 옵션을 기본값으로 덮어쓰지 않는다', (t) =>
{
  const update_mock = t.mock.method(db_manager, 'updateOption', async () => undefined);

  assert.deepEqual(quiz_option.getOptionStorage('not_loaded').getOptionData().quiz, quiz_option.getDefaultQuizOption());

  assert.equal(update_mock.mock.callCount(), 0);
});

test('loadOptionDataList: 다시 불러오면 같은 OptionStorage에 반영하고, 진행 중인 퀴즈가 쓰던 옵션은 바꾸지 않는다', async (t) =>
{
  const row = { guild_id: 'reload_1', ...quiz_option.getDefaultQuizOption() };
  t.mock.method(db_manager, 'selectOptionList', async () => ({ rows: [{ ...row, audio_play_time: 60000 }] }));

  const option_storage = quiz_option.getOptionStorage('reload_1'); // 열려있는 서버 설정 UI가 들고 있는 참조
  const playing_option = quiz_option.getOptionData('reload_1'); // 진행 중인 퀴즈가 들고 있는 참조

  await quiz_option.loadOptionDataList(['reload_1']);

  assert.equal(quiz_option.getOptionStorage('reload_1'), option_storage);
  assert.equal(quiz_option.getOptionData('reload_1').quiz.audio_play_time, 60000);
  assert.equal(playing_option.quiz.audio_play_time, 30000);
});

test('selectSavedQuizOption: 저장된 값을 반환하고, 저장된 적 없는 값은 기본값으로 채운다', async (t) =>
{
  let result = { rows: [{ guild_id: '1', audio_play_time: 60000, hint_type: '주최자             ', max_chance: null }] };
  t.mock.method(db_manager, 'selectOptionList', async () => result);

  assert.deepEqual(await quiz_option.selectSavedQuizOption('1'), { ...quiz_option.getDefaultQuizOption(), audio_play_time: 60000, hint_type: '주최자' });

  result = { rows: [] };
  assert.deepEqual(await quiz_option.selectSavedQuizOption('1'), quiz_option.getDefaultQuizOption());

  result = undefined; // DB 조회 실패
  assert.equal(await quiz_option.selectSavedQuizOption('1'), undefined);
});

test('loadOptionDataList: 조회에 실패하면 잠시 뒤 다시 시도한다', async (t) =>
{
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let result = undefined; // db_core.sendQuery는 실패하면 undefined를 반환한다
  const select_mock = t.mock.method(db_manager, 'selectOptionList', async () => result);

  await quiz_option.loadOptionDataList(['retry_1']);
  assert.equal(select_mock.mock.callCount(), 1);

  result = { rows: [] };
  t.mock.timers.tick(5000);
  await Promise.resolve();
  t.mock.timers.tick(5000);

  assert.equal(select_mock.mock.callCount(), 2); // 성공한 뒤에는 더 시도하지 않는다
});
