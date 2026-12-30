'use strict';

//실제 webm 파일로 재생 길이 조회(getAudioDurationFromPath)와, 재생하지 않고 버린 오디오의
//파일이 닫히는지를 검증한다.

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');

const audio_utility = require('../../utility/util/audio_utility');
const Prepare = require('../../quizbot/quiz_system/lifecycle/prepare');

const resources_path = path.join(__dirname, '..', '..', 'resources');
const webm_files = fs.readdirSync(resources_path, { recursive: true })
  .filter((file_name) => file_name.endsWith('.webm'))
  .map((file_name) => path.join(resources_path, file_name))
  .sort((a, b) => fs.statSync(a).size - fs.statSync(b).size);

const element = (id, data) => Buffer.concat([Buffer.from(id, 'hex'), Buffer.from([0x80 | data.length]), data]);
const float64 = (value) => { const buffer = Buffer.alloc(8); buffer.writeDoubleBE(value); return buffer; };
const webm = (...children) => Buffer.concat([element('1a45dfa3', Buffer.alloc(3)), Buffer.from('1853806701ffffffffffffff', 'hex'), ...children]);

function writeTempFile(t, content)
{
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'quizbot-audio-'));
  t.after(() => fs.rmSync(directory, { recursive: true }));
  const file_path = path.join(directory, 'audio.webm');
  fs.writeFileSync(file_path, content);
  return file_path;
}

test('getAudioDurationFromPath: webm은 전체를 파싱하지 않고도 music-metadata와 같은 길이를 반환한다', async (t) =>
{
  const file_path = webm_files[0]; // 전체 파싱이 느려서 제일 작은 파일로 비교
  const expected = (await audio_utility.getAudioInfoFromPath(file_path)).format.duration;
  const parse_mock = t.mock.method(audio_utility, 'getAudioInfoFromPath');

  assert.ok(expected > 0);
  assert.equal(await audio_utility.getAudioDurationFromPath(file_path), expected);
  assert.equal(parse_mock.mock.callCount(), 0);
});

test('getAudioDurationFromPath: TimecodeScale을 반영한다', async (t) =>
{
  const info = element('1549a966', Buffer.concat([element('2ad7b1', Buffer.from([0x1e, 0x84, 0x80])), element('4489', float64(1500))])); // 2,000,000ns
  const file_path = writeTempFile(t, webm(element('ec', Buffer.alloc(20)), info));

  assert.equal(await audio_utility.getAudioDurationFromPath(file_path), 3);
});

test('getAudioDurationFromPath: 헤더에서 길이를 못 찾으면 기존 방식으로 구한다', async (t) =>
{
  t.mock.method(audio_utility, 'getAudioInfoFromPath', async () => ({ format: { duration: 12.5 } }));

  const cases = {
    'Info에 길이가 없음': webm(element('1549a966', element('2ad7b1', Buffer.from([0x0f, 0x42, 0x40])))),
    'Info 없이 Cluster 시작': webm(element('1f43b675', Buffer.alloc(8))),
    'Info가 중간에 잘림': webm(element('1549a966', element('4489', float64(1000)))).subarray(0, -4),
    'webm이 아닌 내용': Buffer.from('not a webm file'),
    '빈 파일': Buffer.alloc(0),
  };
  for(const [name, content] of Object.entries(cases))
  {
    assert.equal(await audio_utility.getAudioDurationFromPath(writeTempFile(t, content)), 12.5, name);
  }

  assert.equal(await audio_utility.getAudioDurationFromPath('/path/to/song.mp3'), 12.5);
});

test('releaseAudioResource: 재생하지 않은 오디오가 열어둔 파일을 닫는다', { skip: process.platform !== 'linux' }, async () =>
{
  const file_path = webm_files.at(-1); // 버퍼에 다 안 들어가는 큰 파일이어야 스트림이 열린 채로 남는다
  const countOpened = () => fs.readdirSync('/proc/self/fd').filter((fd) =>
  {
    try { return fs.readlinkSync(`/proc/self/fd/${fd}`) === file_path; }
    catch { return false; }
  }).length;
  const waitForOpened = async (expected) =>
  {
    for(let i = 0; i < 100 && countOpened() !== expected; ++i) await new Promise((resolve) => setTimeout(resolve, 20));
    return countOpened();
  };
  const makeQuestion = (audio_start_point) =>
  {
    const audio_file_stream_info = { file_path, audio_duration_sec: 800, audio_start_point, audio_length_sec: 30 };
    const question = { question_audio_repeat: 3, audio_file_stream_info, answer_audio_file_stream_info: audio_file_stream_info };
    Prepare.fillAudioResource(question);
    return question;
  };

  const from_start = makeQuestion(0);
  assert.equal(await waitForOpened(4), 4); // 반복 재생 3 + 정답 1
  Prepare.releaseAudioResource(from_start);
  assert.equal(await waitForOpened(0), 0);

  const seeking = makeQuestion(30);
  Prepare.releaseAudioResource(seeking); // 구간 탐색(SeekStream)이 끝나기 전에 버려지는 경우
  await new Promise((resolve) => setTimeout(resolve, 100));
  assert.equal(await waitForOpened(0), 0);

  assert.doesNotThrow(() => Prepare.releaseAudioResource(undefined));
});
