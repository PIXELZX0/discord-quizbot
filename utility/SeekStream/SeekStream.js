/**
 * 24.01.18 custom node modules 의존성 없앨겸 file stream 용으로 마개조했다.
 * 언제 원복할지 모르니 매개변수쪽은 냅두기로
 */

"use strict";
const WebmSeeker_1 = require("./WebmSeeker");
const fs = require("fs");
/**
 * YouTube Stream Class for seeking audio to a timeStamp.
 */

const StreamType = {
  "Arbitrary": "arbitrary",
  "Raw": "raw",
  "OggOpus": "ogg/opus",
  "WebmOpus": "webm/opus",
  "Opus": "opus",
};

class SeekStream 
{
  constructor(file_path, duration, headerLength, contentLength, bitrate, video_url, options) 
  {
    this.stream = new WebmSeeker_1.WebmSeeker(options.seek, Math.ceil(duration), {
      highWaterMark: 5 * 1000 * 1000,
      readableObjectMode: true
    });
    this.file_path = file_path;
    this.type = StreamType.Opus;
    this.stream.on('close', () => 
    {
      this.cleanup();
    });
    this.stream.on('end', () => 
    {
      this.cleanup();
    });
    this.seek();
  }
  /**
     * **INTERNAL Function**
     *
     * Uses stream functions to parse Webm Head and gets Offset byte to seek to.
     * @returns Nothing
     */
  async seek() 
  {
    const parse = await new Promise((res, rej) => 
    {
      if (!this.stream.headerparsed) 
      {
        const stream = fs.createReadStream(this.file_path, { flags: 'r' });
        if (stream instanceof Error) 
        {
          rej(stream);
          return;
        }

        this.file_stream = stream;
        stream.pipe(this.stream, { end: false }); //아마 header 부분만 재생하는 부분인듯
        // headComplete should always be called, leaving this here just in case
        stream.once('end', () => 
        {
          this.stream.state = WebmSeeker_1.WebmSeekerState.READING_DATA;
          res('');
        });

        this.stream.once('headComplete', () => 
        {
          stream.unpipe(this.stream);
          stream.destroy();
          this.stream.state = WebmSeeker_1.WebmSeekerState.READING_DATA;
          res('');
        });
      }
      else
        res('');
    }).catch((err) => err);

    if (parse instanceof Error) 
    {
      this.stream.emit('error', parse);
      this.cleanup();
      return;
    }

    if (this.stream === null) return; //header 읽는 사이에 정리됨

    await this.loop();
  }

  cleanup() 
  {
    this.file_stream?.destroy(); //재생 전에 버려지면 읽던 파일이 열린 채로 남는다
    this.file_stream = null;
    this.stream = null;
    this.file_path = null;
  }

  async loop() 
  {
    if (this.stream.destroyed) 
    {
      this.cleanup();
      return;
    }
    this.stream.remaining = undefined; //header 단계에서 읽다 남은 조각
    const { start, end } = this.stream.getByteRange();
    const stream = fs.createReadStream(this.file_path, { flags: 'r', start, end });

    if (stream instanceof Error) 
    {
      this.stream.emit('error', stream);
      this.cleanup();
      return;
    }

    this.file_stream = stream;
    stream.pipe(this.stream, { end: false });
    stream.once('error', async () => 
    {
      stream.destroy();
      this.cleanup();
      return;
    });

    stream.on('end', () => 
    {
      this.cleanup();
    });
  }
}
exports.SeekStream = SeekStream;