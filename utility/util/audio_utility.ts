//utility.js에서 분리 (REFACTOR_PLAN.md Phase 5)
//BGM/오디오 재생, 오디오 메타데이터 파싱 관련.
//로직/주석은 원본과 동일 (동작 변경 없음).

const fs = require('fs');
const { createAudioResource, StreamType } = require('@discordjs/voice');
const mm = require('music-metadata');

const { SYSTEM_CONFIG, BGM_TYPE } = require('../../config/system_setting.js');
const logger = require('../logger.js')('Utility');
const misc_utility = require('./misc_utility');

//webm 길이는 파일 맨 앞(Segment > Info)에 들어있다. 보통 수백 byte 안쪽이라 이 정도만 읽으면 충분하다.
const WEBM_HEADER_READ_SIZE = 64 * 1024;
const EBML_ID = {
  SEGMENT: 0x18538067,
  INFO: 0x1549a966,
  CLUSTER: 0x1f43b675,
  TIMECODE_SCALE: 0x2ad7b1,
  DURATION: 0x4489,
};

//미리 로드해둘 것들
let bgm_long_timers: string[] | undefined = undefined;
exports.initializeBGM = (): void =>
{
  const long_timer_path = SYSTEM_CONFIG.BGM_PATH + "/" + BGM_TYPE.COUNTDOWN_LONG;
  bgm_long_timers = [];
  const long_timer_list = fs.readdirSync(long_timer_path);
  long_timer_list.forEach((file_name: string) =>
  {
    bgm_long_timers!.push(long_timer_path + "/" + file_name);
  });
};
exports.fade_audio_play = async (audio_player: any, audio_resource: any, from: number, to: number, duration: number): Promise<NodeJS.Timeout | undefined> =>
{
  const interval = SYSTEM_CONFIG.FADE_INTERVAL; //ms단위

  let current_time = 0;
  let current_volume = from;

  let gap = to - from; //0 < ? fade_out, 0 > ? fade_in

  const is_fade_in = gap >= 0 ? true : false;

  if (is_fade_in == true)
  {
    audio_player.play(audio_resource);
    if (audio_resource == undefined || audio_resource.volume == undefined) return;
    audio_resource.volume.setVolume(current_volume);
  }

  const change_per = gap / (duration / interval);
  const timer_id = setInterval(() =>
  {

    if (audio_resource == undefined || audio_resource.volume == undefined) //가드 코드
    {
      clearInterval(timer_id);
    }

    if (current_time >= duration)
    {
      if (is_fade_in == false && audio_resource.volume.volume == 0)
      {
        audio_player.stop();
      }
      clearInterval(timer_id);
      return;
    }

    current_time += interval;

    if (current_volume != to)
    {
      current_volume += change_per;

      if (current_volume < 0) current_volume = 0;

      if (is_fade_in == true && current_volume > to) current_volume = to;
      if (is_fade_in == false && current_volume < to) current_volume = to;

      audio_resource.volume.setVolume(current_volume);
    }

  }, interval);

  return timer_id;
};
exports.getBlobLength = () =>
{
  // https://www.npmjs.com/package/get-blob-duration
  // https://www.npmjs.com/package/ffprobe-duration
};
exports.getAudioInfoFromPath = async (file_path: string) =>
{
  return await mm.parseFile(file_path, { skipCovers: true, skipPostHeaders: true });
};
/** EBML element 헤더(id, 데이터 시작 위치, 데이터 크기)를 읽는다. buffer를 벗어나면 undefined */
const readEbmlElement = (buffer: Buffer, offset: number): { id: number, data_start: number, size: number } | undefined =>
{
  const id_length = Math.clz32(buffer[offset]) - 23; //첫 byte의 앞쪽 0 개수 + 1 = 길이
  const size_offset = offset + id_length;
  if (id_length > 4 || size_offset >= buffer.length) return undefined;

  const size_length = Math.clz32(buffer[size_offset]) - 23;
  const data_start = size_offset + size_length;
  if (size_length > 8 || data_start > buffer.length) return undefined;

  let size = buffer[size_offset] & ((1 << (8 - size_length)) - 1);
  for (let i = size_offset + 1; i < data_start; ++i)
  {
    size = (size * 256) + buffer[i]; //8byte까지 올 수 있어서 비트 연산은 쓰면 안된다.
  }

  return { id: buffer.readUIntBE(offset, id_length), data_start, size };
};
/** webm 헤더에서 재생 길이(sec)를 꺼낸다. 헤더에 없으면 undefined */
const parseWebmDuration = (buffer: Buffer): number | undefined =>
{
  let timecode_scale = 1000000; //webm 기본값
  let duration: number | undefined = undefined;

  let offset = 0;
  let info_end = Infinity;
  while (offset < buffer.length && offset < info_end)
  {
    const element = readEbmlElement(buffer, offset);
    if (element === undefined || element.id === EBML_ID.CLUSTER) return undefined; //Info 없이 오디오 데이터가 시작됨

    const { id, data_start, size } = element;
    if (id === EBML_ID.SEGMENT) //안쪽으로 들어간다
    {
      offset = data_start;
      continue;
    }

    const data_end = data_start + size;
    if (data_end > buffer.length) return undefined;

    if (id === EBML_ID.INFO)
    {
      info_end = data_end;
      offset = data_start;
      continue;
    }

    if (id === EBML_ID.TIMECODE_SCALE && size >= 1 && size <= 6) timecode_scale = buffer.readUIntBE(data_start, size);
    if (id === EBML_ID.DURATION && size === 4) duration = buffer.readFloatBE(data_start);
    if (id === EBML_ID.DURATION && size === 8) duration = buffer.readDoubleBE(data_start);

    offset = data_end;
  }

  return duration === undefined ? undefined : duration * timecode_scale / 1000000000;
};
/**
 * 오디오 재생 길이(sec)만 필요할 때 사용한다. 알 수 없으면 undefined
 * music-metadata는 webm의 모든 오디오 블록을 끝까지 훑어서 10MB 파일 하나에 CPU를 수 초씩 쓴다.
 * webm은 헤더만 읽고, 헤더에 길이가 없거나 다른 포맷이면 기존 방식(getAudioInfoFromPath)으로 구한다.
 */
exports.getAudioDurationFromPath = async (file_path: string): Promise<number | undefined> =>
{
  if (file_path.endsWith('.webm'))
  {
    const file = await fs.promises.open(file_path, 'r');
    try
    {
      const { buffer, bytesRead } = await file.read(Buffer.alloc(WEBM_HEADER_READ_SIZE), 0, WEBM_HEADER_READ_SIZE, 0);
      const duration = parseWebmDuration(buffer.subarray(0, bytesRead));
      if (duration !== undefined) return duration;
    }
    finally
    {
      await file.close();
    }
  }

  const audio_info = await exports.getAudioInfoFromPath(file_path);
  return audio_info.format.duration;
};
exports.getAudioInfoFromStream = async (stream: any) =>
{
  return await mm.parseStream(stream, { skipCovers: true, skipPostHeaders: true });
};
exports.getAudioInfoFromBuffer = async (buffer: any) =>
{
  return await mm.parseBuffer(buffer, { skipCovers: true, skipPostHeaders: true });
};
//Deprecated
exports.getSizeOfMetadata = (file_type: string): number | undefined =>
{
  //그냥 꼼수로 가져오자... byte 단위다
  switch (file_type)
  {
  case "mp3":
    return 12288; //AI가 10kb ~ 12kb 정도라 했음
  case "ogg":
    return 144; //보통 142
  case "wav":
    return 44; //44고정

  default: return undefined;
  }
};
exports.playBGM = async (audio_player: any, bgm_type: string) =>
{

  if (audio_player == undefined) return;

  let bgm_file_path: string | undefined = undefined;
  if (bgm_type == BGM_TYPE.COUNTDOWN_LONG)
  {
    if (bgm_long_timers == undefined || bgm_long_timers.length == 0)
    {
      logger.error("BGM long timer list is empty, check long timer path or InitializeBGM() function has been called");
      return undefined;
    }
    const rd = misc_utility.getRandom(0, bgm_long_timers.length);
    bgm_file_path = bgm_long_timers[rd];
  }
  else
  {
    bgm_file_path = SYSTEM_CONFIG.BGM_PATH + "/" + bgm_type;
  }

  if (bgm_file_path == undefined) return;

  const bgm_file_stream = fs.createReadStream(bgm_file_path, { flags: 'r' });

  //23.01.23 use_inline_volume 옵션을 끄니, bgm이 안나오는 버그가 있었다.
  //도저히 왜 그런지는 모르겠으나, file 경로를 createAudioResource로 넘기지 않고,
  //stream을 만들어 넘기고, bgm 유형을 mp3에서 opus로 변경하니 해결됐다.
  //버그 맞다. 로컬 파일 재싱 시에는 항상 스트림을 만들어서 넘겨라 https://github.com/discordjs/discord.js/issues/7232

  let inputType = StreamType.WebmOpus;
  if (bgm_file_path.endsWith(".opus")) inputType = StreamType.OggOpus;
  if (bgm_file_path.endsWith(".mp3")) inputType = StreamType.Arbitrary;

  const bgm_resource = createAudioResource(bgm_file_stream, {
    inputType: inputType,
    inlineVolume: false,
  });
  audio_player.play(bgm_resource);

  return bgm_resource;
};
