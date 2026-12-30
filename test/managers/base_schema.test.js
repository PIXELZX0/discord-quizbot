'use strict';

//새로 설치할 때 쓰는 base.sql에, 코드가 저장하는 컬럼이 빠져있지 않은지 검증한다.
//(question_audio_repeat가 빠져있어서 새로 설치한 환경에서는 문제 저장이 전부 실패한 적이 있다)

const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');

const { UserQuizInfo, UserQuestionInfo } = require('../../quizbot/managers/user_quiz_info_manager');
const { getDefaultQuizOption } = require('../../quizbot/quiz_option/quiz_option.js');

const base_sql = fs.readFileSync(path.join(__dirname, '..', '..', 'auto_script', 'db_backup', 'base.sql'), 'utf8');

const tables = {
  tb_quiz_info: Object.keys(new UserQuizInfo().data),
  tb_question_info: Object.keys(new UserQuestionInfo().data),
  tb_option: Object.keys(getDefaultQuizOption()),
};

for(const [table_name, code_columns] of Object.entries(tables))
{
  test(`base.sql: ${table_name}에 코드가 사용하는 컬럼이 모두 있다`, () =>
  {
    const [, definition] = base_sql.match(new RegExp(`CREATE TABLE quizbot\\.${table_name} \\(\\n([\\s\\S]*?)\\n\\);`));
    const table_columns = definition.split('\n').map((line) => line.trim().split(' ')[0]);

    assert.deepEqual(code_columns.filter((column) => table_columns.includes(column) === false), []);
  });
}
