'use strict';

//외부 modules


//로컬 modules
const db_manager = require('../managers/db_manager.js');
const logger = require('../../utility/logger.js')('OptionManager');

/** global 변수 **/
let option_storage_map = {}; //서버별 옵션 값

const LOAD_RETRY_INTERVAL = 5000; //옵션 조회 실패 시 재시도 간격(ms)

const OPTION_TYPE = {
  HINT_TYPE: {
    AUTO: "자동",
    VOTE: "투표",
    OWNER: "주최자",
  },
  SKIP_TYPE: {
    VOTE: "투표",
    OWNER: "주최자",
  },
  SCORE_TYPE: {
    TIME: "남은 시간 비례",
    POINT: "고정 점수"
  },
  ENABLED: 'true',
  DISABLED: 'false',
  UNLIMITED: -1,
};

//#region exports 정의

//2026-08-12(UI 개선 2라운드 B-4 [P2], "기본값으로 초기화" 신설) - OptionStorage 생성자에 있던
//기본값 객체를 모듈 상수로 뽑아서 서버 설정 화면(server-setting-ui.ts)의 초기화 버튼도 같은 값을
//쓸 수 있게 함(값 자체는 변경 없음, 동작 변경 없는 순수 추출).
const DEFAULT_QUIZ_OPTION = {
  audio_play_time: 30000,
  hint_type: OPTION_TYPE.HINT_TYPE.VOTE,
  skip_type: OPTION_TYPE.SKIP_TYPE.VOTE,
  use_similar_answer: OPTION_TYPE.ENABLED,
  score_type: OPTION_TYPE.SCORE_TYPE.POINT,
  improved_audio_cut: OPTION_TYPE.ENABLED,
  use_message_intent: OPTION_TYPE.ENABLED,
  score_show_max: OPTION_TYPE.UNLIMITED,
  max_chance: OPTION_TYPE.UNLIMITED,
};

const OPTION_FIELDS = Object.keys(DEFAULT_QUIZ_OPTION).join(', ');

const trimOptionValue = (value) => typeof value == 'string' ? value.trim() : value; //char(16) 컬럼이라 뒤에 공백이 붙어있다

exports.OPTION_TYPE = OPTION_TYPE;

exports.getDefaultQuizOption = () => ({ ...DEFAULT_QUIZ_OPTION });

exports.getOptionStorage = (guild_id) => 
{
  let option_storage = option_storage_map[guild_id];
  if(option_storage == undefined)
  {
    //여기서 기본값을 DB에 저장하면 안된다. 저장된 옵션을 아직 못 불러온 것일 수도 있어서 덮어쓰게 된다.
    //저장된 옵션이 없는 서버는 그냥 기본값으로 동작하고, 유저가 저장할 때 DB에 들어간다.
    option_storage = new OptionStorage(guild_id);
    option_storage_map[guild_id] = option_storage;
  }
  return option_storage;
};

exports.getOptionData = (guild_id) =>
{
  const option_storage = exports.getOptionStorage(guild_id);
  return option_storage.getOptionData();
};

/** 여러 서버의 저장된 옵션을 쿼리 한 번으로 불러온다. 저장된 옵션이 없는 서버는 건너뛴다 */
exports.loadOptionDataList = async (guild_id_list) => 
{
  const result = await db_manager.selectOptionList(guild_id_list, OPTION_FIELDS);

  if(result == undefined) //조회 실패. 이대로 두면 저장된 옵션 대신 기본값으로 동작하므로 다시 시도한다
  {
    logger.error(`Failed to load option data of ${guild_id_list.length} guilds. retry after ${LOAD_RETRY_INTERVAL}ms`);
    setTimeout(() => exports.loadOptionDataList(guild_id_list), LOAD_RETRY_INTERVAL);
    return;
  }

  for(const { guild_id, ...option_row } of result.rows)
  {
    exports.getOptionStorage(guild_id).applyOptionRow(option_row);
  }
};

/**
 * 캐시를 거치지 않고 DB에 저장된 옵션 값을 읽는다. 조회에 실패하면 undefined
 * 옵션 캐시는 클러스터에만 있으므로 마스터 프로세스(웹)는 이걸 써야한다.
 */
exports.selectSavedQuizOption = async (guild_id) =>
{
  const result = await db_manager.selectOptionList([guild_id], OPTION_FIELDS);
  if(result == undefined)
  {
    return undefined;
  }

  const quiz_option = exports.getDefaultQuizOption(); //저장된 적 없는 값은 기본값
  for(const field of Object.keys(quiz_option))
  {
    quiz_option[field] = trimOptionValue(result.rows[0]?.[field]) ?? quiz_option[field];
  }
  return quiz_option;
};

//#endregion

//#region 옵션 관련
class OptionStorage
{
  constructor(guild_id)
  {
    this.guild_id = guild_id;

    this.option = {
      quiz: { ...DEFAULT_QUIZ_OPTION }
    };
  }

  applyOptionRow(result_row)
  {
    let option_data = {};
    Object.keys(result_row).forEach((key) => 
    {
      option_data[key] = trimOptionValue(result_row[key]);
    });
    this.option = { quiz: option_data }; //진행 중인 퀴즈가 들고 있는 옵션은 바뀌지 않게 새 객체로 교체
  }

  async saveOptionToDB()
  {
    let option_fields = '';
    let option_values = '';
    Object.keys(this.option.quiz).forEach((field) =>
    {
      if(option_fields != '')
      {
        option_fields += ', ';
      }
      option_fields += `${field}`;
    });

    Object.values(this.option.quiz).forEach((value) =>
    {
      if(option_values != '')
      {
        option_values += ', ';
      }
      option_values += `'${`${value}`.trim()}'`;
    });

    return db_manager.updateOption(this.guild_id, option_fields, option_values);
  }

  getOptionData()
  {
    return this.option;
  }
}
//#endregion