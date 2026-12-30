'use strict';

/**
* logger.js
* 로깅용 모듈
*/

const { SYSTEM_CONFIG } = require('../config/system_setting.js'); 
const winston = require('winston');
const winstonDaily = require('winston-daily-rotate-file'); // 날짜별로 로그 저장
const { combine, timestamp, printf } = winston.format;
 
const logDir = SYSTEM_CONFIG.LOG_PATH;  // 로그 저장할 경로
const colorize = winston.format.colorize(); // 로그레벨별로 색상 정의
 
// 기본설정을 사용하면 로그레벨만 색상이 적용되어 출력되는 로그를 재정의하였다.
// Define log format
const logFormat = printf(({ level, message, label, timestamp }) => 
{
  return `${colorize.colorize(level, `${timestamp} [${level}] [${label ?? 'default'}]`)} : ${message}`;
  // return `${colorize.colorize(level, `[${timestamp}] [${level.toUpperCase()}] ${label ?? 'default'}:`)} ${message}`;
});
 
/**
 * 모든 라벨이 같이 쓰는 logger.
 * 라벨마다 logger를 따로 만들면 같은 로그 파일을 그 수만큼 중복으로 열고, 파일 회전/정리도 제각각 돌아간다.
 */
const base_logger = winston.createLogger({
  /**
     * Log Level
     * error: 0, warn: 1, info: 2, http: 3, verbose: 4, debug: 5, silly: 6
     */
  format: combine(
    timestamp({
      format: 'YYYY-MM-DD HH:mm:ss',
    }),
    logFormat,
  ),
  transports: [
    // info 레벨 로그를 저장할 파일 설정
    new winston.transports.DailyRotateFile({
      levels: { // 숫자가 낮을 수록 우선순위가 높습니다.
        error: 0,
        warn: 1,
        info: 2,
        debug: 3,
      },
      level: SYSTEM_CONFIG.DEVELOP_MODE ? 'debug' : 'info',
      datePattern: 'YYYY-MM-DD',
      dirname: logDir,
      filename: `%DATE%.log`,
      zippedArchive: true,	
      // handleExceptions: true,
      maxFiles: SYSTEM_CONFIG.LOG_MAX_FILES,
      maxSize: SYSTEM_CONFIG.LOG_MAX_SIZE,
    }),
    // // error 레벨 로그를 저장할 파일 설정
    // new winstonDaily({
    //     level: 'error',
    //     datePattern: 'YYYY-MM-DD',
    //     dirname: logDir + '/error',  // error.log 파일은 /logs/error 하위에 저장
    //     filename: `%DATE%.error.log`,
    //     maxFiles: 30,
    //     zippedArchive: true,
    // }),
  ],
});

// Production 환경이 아닌 경우(dev 등) - Console 로그 출력 (format은 위에서 만든 결과를 그대로 쓴다)
if (SYSTEM_CONFIG.DEVELOP_MODE == true) 
{
  base_logger.add(new winston.transports.Console({
    // handleExceptions: true,
    level: 'debug',
  }));
}

/**
 * winston 로그 사용을 위한 함수
 * @param path{string}: label
 * @returns {Logger}
 */
const getLogger = (path) => base_logger.child({ label: path });
 
module.exports = getLogger;
