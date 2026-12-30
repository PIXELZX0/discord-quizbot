"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebmSeeker = exports.WebmSeekerState = void 0;
const play_audio_1 = require("play-audio");
const node_stream_1 = require("node:stream");
var DataType;
(function (DataType) 
{
  DataType[DataType["master"] = 0] = "master";
  DataType[DataType["string"] = 1] = "string";
  DataType[DataType["uint"] = 2] = "uint";
  DataType[DataType["binary"] = 3] = "binary";
  DataType[DataType["float"] = 4] = "float";
})(DataType || (DataType = {}));
var WebmSeekerState;
(function (WebmSeekerState) 
{
  WebmSeekerState["READING_HEAD"] = "READING_HEAD";
  WebmSeekerState["READING_DATA"] = "READING_DATA";
})(WebmSeekerState = exports.WebmSeekerState || (exports.WebmSeekerState = {}));
const WEB_ELEMENT_KEYS = Object.keys(play_audio_1.WebmElements);
class WebmSeeker extends node_stream_1.Duplex 
{
  /** 파일의 sec 지점부터 duration(초)만큼의 오디오 패킷만 내보낸다 */
  constructor(sec, duration, options) 
  {
    super(options);
    this.state = WebmSeekerState.READING_HEAD;
    this.cursor = 0;
    this.header = new play_audio_1.WebmHeader();
    this.headfound = false;
    this.headerparsed = false;
    this.data_length = 0;
    this.data_size = 0;
    this.offset = 0; //segment 데이터 시작 위치. cue의 position은 여기가 기준이다
    this.start_ms = sec * 1000;
    this.end_ms = (sec + duration) * 1000;
  }
  get vint_length() 
  {
    let i = 0;
    for (; i < 8; i++) 
    {
      if ((1 << (7 - i)) & this.chunk[this.cursor])
        break;
    }
    return ++i;
  }
  vint_value() 
  {
    if (!this.chunk)
      return false;
    const length = this.vint_length;
    if (this.chunk.length < this.cursor + length)
      return false;
    let value = this.chunk[this.cursor] & ((1 << (8 - length)) - 1);
    for (let i = this.cursor + 1; i < this.cursor + length; i++)
      value = (value << 8) + this.chunk[i];
    this.data_size = length;
    this.data_length = value;
    return true;
  }
  cleanup() 
  {
    this.cursor = 0;
    this.chunk = undefined;
    this.remaining = undefined;
  }
  _read() 
  { }
  /**
   * 재생 구간이 들어있는 파일 범위(byte)를 Cues(시각 -> cluster 위치)로 찾는다.
   * cluster 단위라 앞뒤로 조금 더 읽게 되는데, 구간 밖의 패킷은 readTag에서 버린다.
   * Cues가 없는 파일은 전체를 읽는다.
   */
  getByteRange() 
  {
    const cues = this.header.segment.cues ?? [];
    const start_cue = cues.findLast((cue) => cue.time <= this.start_ms);
    const end_cue = cues.find((cue) => cue.time >= this.end_ms);
    if (!start_cue)
      return { start: 0, end: Infinity };
    return {
      start: this.offset + start_cue.position,
      end: end_cue ? this.offset + end_cue.position - 1 : Infinity,
    };
  }
  _write(chunk, _, callback) 
  {
    if (this.remaining) 
    {
      this.chunk = Buffer.concat([this.remaining, chunk]);
      this.remaining = undefined;
    }
    else
      this.chunk = chunk;
    let err;
    if (this.state === WebmSeekerState.READING_HEAD)
      err = this.readHead();
    else
      err = this.readTag();
    if (err)
      callback(err);
    else
      callback();
  }
  readHead() 
  {
    if (!this.chunk)
      return new Error('Chunk is missing');
    while (this.chunk.length > this.cursor) 
    {
      const oldCursor = this.cursor;
      const id = this.vint_length;
      if (this.chunk.length < this.cursor + id)
        break;
      const ebmlID = this.parseEbmlID(this.chunk.slice(this.cursor, this.cursor + id).toString('hex'));
      this.cursor += id;
      if (!this.vint_value()) 
      {
        this.cursor = oldCursor;
        break;
      }
      if (!ebmlID) 
      {
        if (this.chunk.length < this.cursor + this.data_size + this.data_length) //다음 chunk까지 이어지면 마저 받은 뒤에 건너뛴다
        {
          this.cursor = oldCursor;
          break;
        }
        this.cursor += this.data_size + this.data_length;
        continue;
      }
      if (!this.headfound) 
      {
        if (ebmlID.name === 'ebml')
          this.headfound = true;
        else
          return new Error('Failed to find EBML ID at start of stream.');
      }
      const data = this.chunk.slice(this.cursor + this.data_size, this.cursor + this.data_size + this.data_length);
      const parse = this.header.parse(ebmlID, data);
      if (parse instanceof Error)
        return parse;
      if (ebmlID.name === 'segment')
        this.offset = this.cursor + this.data_size;
      //Cues를 다 읽었고 오디오 데이터가 시작되면 header는 끝. Cues가 파일 맨 뒤에 있으면 끝까지 읽는다
      if (ebmlID.name === 'cluster' && this.header.segment.cues) 
      {
        this.cursor = 0;
        this.emit('headComplete');
        return;
      }
      if (ebmlID.type === DataType.master) 
      {
        this.cursor += this.data_size;
        continue;
      }
      if (this.chunk.length < this.cursor + this.data_size + this.data_length) 
      {
        this.cursor = oldCursor;
        break;
      }
      else
        this.cursor += this.data_size + this.data_length;
    }
    this.remaining = this.chunk.slice(this.cursor);
    this.cursor = 0;
  }
  readTag() 
  {
    if (!this.chunk)
      return new Error('Chunk is missing');
    while (this.chunk.length > this.cursor) 
    {
      const oldCursor = this.cursor;
      const id = this.vint_length;
      if (this.chunk.length < this.cursor + id)
        break;
      const ebmlID = this.parseEbmlID(this.chunk.slice(this.cursor, this.cursor + id).toString('hex'));
      this.cursor += id;
      if (!this.vint_value()) 
      {
        this.cursor = oldCursor;
        break;
      }
      if (!ebmlID) 
      {
        if (this.chunk.length < this.cursor + this.data_size + this.data_length) //다음 chunk까지 이어지면 마저 받은 뒤에 건너뛴다
        {
          this.cursor = oldCursor;
          break;
        }
        this.cursor += this.data_size + this.data_length;
        continue;
      }
      const data = this.chunk.slice(this.cursor + this.data_size, this.cursor + this.data_size + this.data_length);
      const parse = this.header.parse(ebmlID, data);
      if (parse instanceof Error)
        return parse;
      if (ebmlID.type === DataType.master) 
      {
        this.cursor += this.data_size;
        continue;
      }
      if (this.chunk.length < this.cursor + this.data_size + this.data_length) 
      {
        this.cursor = oldCursor;
        break;
      }
      else
        this.cursor += this.data_size + this.data_length;
      if (ebmlID.name === 'simpleBlock') 
      {
        const track = this.header.segment.tracks[this.header.audioTrack];
        if (!track || track.trackType !== 2)
          return new Error('No audio Track in this webm file.');
        const time = this.header.segment.cluster.time + data.readInt16BE(1); //블록 시각은 cluster 기준 상대값
        if ((data[0] & 0xf) === track.trackNumber && time >= this.start_ms && time < this.end_ms)
          this.push(data.slice(4));
      }
    }
    this.remaining = this.chunk.slice(this.cursor);
    this.cursor = 0;
  }
  parseEbmlID(ebmlID) 
  {
    if (WEB_ELEMENT_KEYS.includes(ebmlID))
      return play_audio_1.WebmElements[ebmlID];
    else
      return false;
  }
  _destroy(error, callback) 
  {
    this.cleanup();
    callback(error);
  }
  _final(callback) 
  {
    this.cleanup();
    callback();
  }
}
exports.WebmSeeker = WebmSeeker;
//# sourceMappingURL=WebmSeeker.js.map