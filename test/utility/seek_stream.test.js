'use strict';

//오디오 구간 탐색(SeekStream)이 요청한 구간의 패킷만 정확히 내보내는지 검증한다.
//예전에는 탐색 위치를 어림잡고 거기서 0xa3 byte를 찾아 블록 시작으로 봤는데, 오디오 데이터 안의
//0xa3을 잘못 집으면 그 뒤를 전부 잘못 해석해서 소리가 나오지 않았다.

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');

const { SeekStream } = require('../../utility/SeekStream/SeekStream.js');

const uint = (value, length) => { const buffer = Buffer.alloc(length); buffer.writeUIntBE(value, 0, length); return buffer; };
const element = (id, ...children) =>
{
  const data = Buffer.concat(children);
  const size = uint(data.length, 4);
  size[0] |= 0x10; // 4byte 길이 표기
  return Buffer.concat([Buffer.from(id, 'hex'), size, data]);
};

const PACKET_MS = 20;
const CLUSTER_MS = 4980; // 실제 파일처럼 cue 시각이 초 단위로 딱 떨어지지 않게
const TOTAL_MS = 60000;

//블록 헤더처럼 보이는 byte를 잔뜩 넣고, 맨 뒤에 시각을 적어둔 가짜 오디오 패킷
const makePacket = (time) => Buffer.concat([Buffer.from('a3828181a38281'.repeat(40), 'hex'), uint(time, 4)]);

const cluster = (start_time) =>
{
  const blocks = [];
  for(let time = start_time; time < start_time + CLUSTER_MS && time < TOTAL_MS; time += PACKET_MS)
  {
    blocks.push(element('a3', Buffer.from([0x81]), uint(time - start_time, 2), Buffer.from([0x80]), makePacket(time)));
  }
  return element('1f43b675', element('e7', uint(start_time, 4)), element('ab', Buffer.alloc(300)), ...blocks); // ab: 파서가 모르는 요소
};

function makeWebm(cues_position)
{
  const tracks = element('1654ae6b', element('ae', element('d7', uint(1, 1)), element('83', uint(2, 1)), element('86', Buffer.from('A_OPUS'))));
  const clusters = [];
  for(let time = 0; time < TOTAL_MS; time += CLUSTER_MS) clusters.push(cluster(time));

  const makeCues = (first_cluster_position) =>
  {
    let position = first_cluster_position;
    return element('1c53bb6b', ...clusters.map((data, index) =>
    {
      const cue = element('bb', element('b3', uint(index * CLUSTER_MS, 4)), element('b7', element('f7', uint(1, 1)), element('f1', uint(position, 4))));
      position += data.length;
      return cue;
    }));
  };

  const cues_length = makeCues(0).length;
  const segment = {
    front: () => [tracks, makeCues(tracks.length + cues_length), ...clusters],
    back: () => [tracks, ...clusters, makeCues(tracks.length)],
    none: () => [tracks, ...clusters],
  }[cues_position]();
  return Buffer.concat([element('1a45dfa3', element('4282', Buffer.from('webm'))), element('18538067', ...segment)]);
}

async function readPacketTimes(file_path, seek, duration)
{
  const { stream } = new SeekStream(file_path, duration, 0, undefined, undefined, undefined, { file: true, seek });
  const times = [];
  await new Promise((resolve, reject) =>
  {
    let timer = setTimeout(resolve, 500); // 파일을 다 읽어도 'end'는 오지 않는다
    stream.on('data', (packet) =>
    {
      times.push(packet.readUInt32BE(packet.length - 4));
      clearTimeout(timer);
      timer = setTimeout(resolve, 100);
    });
    stream.on('error', reject);
  });
  return times;
}

for(const [cues_position, description] of [['front', '앞에 있는'], ['back', '뒤에 있는'], ['none', '없는']])
{
  test(`SeekStream: Cues가 ${description} 파일에서 요청한 구간의 패킷만 빠짐없이 내보낸다`, async (t) =>
  {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'quizbot-seek-'));
    t.after(() => fs.rmSync(directory, { recursive: true }));
    const file_path = path.join(directory, 'audio.webm');
    fs.writeFileSync(file_path, makeWebm(cues_position));

    for(const [seek, duration] of [[1, 10], [9, 3], [23, 20], [55, 20]])
    {
      const expected = [];
      for(let time = seek * 1000; time < Math.min((seek + duration) * 1000, TOTAL_MS); time += PACKET_MS) expected.push(time);

      assert.deepEqual(await readPacketTimes(file_path, seek, duration), expected, `${seek}초부터 ${duration}초`);
    }
  });
}
