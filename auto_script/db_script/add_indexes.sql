-- 이미 운영 중인 DB에 조회용 인덱스를 추가한다. (새로 설치하는 경우엔 base.sql에 이미 들어있어서 필요 없음)
-- 봇을 끄지 않고 실행해도 되고, 여러 번 실행해도 된다.
-- 사용법: sudo -u postgres psql -d quizbot3 -f add_indexes.sql

-- 퀴즈의 문제 목록 조회 (플레이 시작, 퀴즈 편집, 웹 퀴즈 상세)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_question_info_quiz_id ON quizbot.tb_question_info USING btree (quiz_id);

-- 내가 만든 퀴즈 목록 조회
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_quiz_info_creator_id ON quizbot.tb_quiz_info USING btree (creator_id);
