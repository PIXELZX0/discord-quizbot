<h1 align="center">🎉 DISCORD QUIZBOT 🎉</h1>

<p align="center">
  <a href="https://koreanbots.dev/bots/788060831660114012">
    <img alt="퀴즈봇" src="https://github.com/user-attachments/assets/ad187303-0772-4ba0-823f-706df490cc13" width="450">
  </a>
</p>

<p align="center"><b>디스코드에서 여러 사람들과 퀴즈를 풀며 경쟁하세요!</b></p>

<p align="center">
  <img alt="Node.js 22.12 이상" src="https://img.shields.io/badge/Node.js-22.12%2B-339933?logo=nodedotjs&logoColor=white">
  <img alt="discord.js 14" src="https://img.shields.io/badge/discord.js-14-5865F2?logo=discord&logoColor=white">
  <img alt="PostgreSQL 14" src="https://img.shields.io/badge/PostgreSQL-14-4169E1?logo=postgresql&logoColor=white">
  <a href="License"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-green"></a>
</p>

<p align="center">
  <a href="https://discord.com/oauth2/authorize?client_id=788060831660114012&permissions=2150681600&scope=bot"><b>퀴즈봇 초대하기</b></a>
  · <a href="https://koreanbots.dev/bots/788060831660114012">한국 디스코드 리스트</a>
  · <a href="https://discord.gg/Xjrq8ZZcd7">지원센터</a>
</p>

---

노래 맞추기, 그림 퀴즈, OX 퀴즈 등을 디스코드 음성 채널에서 함께 푸는 봇입니다.
다른 서버와 대결할 수 있고, 직접 만든 퀴즈를 공유할 수도 있습니다.

> **원본 저장소: [OtterBK/discord-quizbot-v2](https://github.com/OtterBK/discord-quizbot-v2)**
>
> 이 저장소는 원본을 포크해서 속도를 개선하고 버그를 고친 버전입니다.
> 위 링크로 초대하는 봇은 원작자가 운영하며, 아래 [최근 개선 사항](#최근-개선-사항)은 이 저장소의 코드에 적용된 내용입니다.

## 목차

**사용하기**

- [시작하기](#시작하기)
- [명령어](#명령어)
- [기능](#기능)

**직접 운영하기**

- [최근 개선 사항](#최근-개선-사항)
- [설치](#설치)
- [설정](#설정)
- [실행과 운영](#실행과-운영)
- [문제 해결](#문제-해결)
- [개발](#개발)
- [원본 저장소와 라이선스](#원본-저장소와-라이선스)

---

## 시작하기

1. [퀴즈봇을 서버에 초대](https://discord.com/oauth2/authorize?client_id=788060831660114012&permissions=2150681600&scope=bot)합니다.
2. 음성 채널에 들어갑니다.
3. 채팅 채널에 `/퀴즈`를 입력하고 **디스코드 UI**와 **웹 UI** 중 하나를 고릅니다.
4. 퀴즈를 골라 시작한 뒤, 채팅으로 정답을 입력합니다.

## 명령어

| 명령어 | 설명 |
|---|---|
| `/퀴즈`, `/quiz` | 퀴즈 메뉴를 엽니다. |
| `/퀴즈만들기` | 퀴즈 제작 메뉴를 엽니다. 개인 메시지(DM)로 진행됩니다. |
| `/답 [답안]` | 진행 중인 문제의 정답을 제출합니다. |
| `/도움말` | 명령어 사용법을 보여줍니다. |
| `/챗 [메시지]` | 멀티플레이 중 상대 서버에 메시지를 보냅니다. |
| `/채팅전환` | 멀티플레이 전체 채팅을 켜거나 끕니다. |
| `/퀴즈정리` | 문제가 생겼을 때 서버에서 진행 중인 퀴즈를 강제로 정리합니다. |

## 기능

### 디스코드 UI와 웹 UI

`/퀴즈`와 `/퀴즈만들기`는 디스코드 안에서 버튼으로 진행할 수도 있고, 웹 페이지에서 진행할 수도 있습니다.
웹 UI에서 퀴즈를 검색하고 고르면 디스코드 채널 화면에 바로 반영됩니다. 순위표, 공지, 서버 옵션도 웹에서 볼 수 있습니다.

<p align="center">
  <img alt="웹 UI에서 유저 퀴즈를 검색하고 고르는 화면 (예시 데이터)" src="docs/images/web-select.png" width="700">
</p>

<details>
  <summary>디스코드 UI 화면 보기</summary>
  <br>
  <img alt="디스코드 UI 메인 메뉴" src="https://github.com/user-attachments/assets/cbfe416d-94d9-4e2b-be3b-a53fa24b7fd2" width="400">
</details>

### 서버원과 게임하기

- **공식 퀴즈**: 개발자가 미리 만들어 둔 퀴즈입니다.
- **유저 제작 퀴즈**: 유저들이 `/퀴즈만들기`로 직접 만든 퀴즈입니다. 추천을 많이 받고 많이 플레이된 퀴즈에는 인증 표시가 붙습니다.
- **랜덤 퀴즈**: 장르를 고르거나 퀴즈를 골라 담으면 그 안에서 무작위로 문제를 냅니다. 웹 UI에서는 골라 담은 목록을 프리셋으로 10개까지 저장할 수 있습니다.

<details>
  <summary>스냅샷 보기</summary>
  <br>
  <img alt="서버원과 게임하기 화면 1" src="https://github.com/user-attachments/assets/d20b1e00-65f8-4bf4-9cc9-dbc5d345df96" width="330">
  <img alt="서버원과 게임하기 화면 2" src="https://github.com/user-attachments/assets/c0027680-3740-462a-8558-f4f95bda3c83" width="330">
  <img alt="서버원과 게임하기 화면 3" src="https://github.com/user-attachments/assets/0c7c76e4-6f05-467b-a6a8-576311355fdc" width="330">
  <img alt="서버원과 게임하기 화면 4" src="https://github.com/user-attachments/assets/e7350e14-3e50-4850-9607-e74347901b8e" width="330">
</details>

### 다른 서버와 경쟁하기

서버원들과 협력해 다른 서버와 대결하는 멀티플레이 모드입니다.

1. 대기 중인 로비에 들어가거나 새로 만듭니다.
2. 참가한 서버는 **준비**를 누르고, 호스트는 퀴즈 장르나 목록을 고른 뒤 **시작**을 누릅니다.
3. 결과에 따라 MMR 점수가 바뀌고 순위표에 반영됩니다. 지난 시즌 순위도 볼 수 있습니다.

<details>
  <summary>스냅샷 보기</summary>
  <br>
  <img alt="멀티플레이 화면 1" src="https://github.com/user-attachments/assets/97bd6c23-de08-4475-9079-ee7d6576edb2" width="330">
  <img alt="멀티플레이 화면 2" src="https://github.com/user-attachments/assets/57500cdd-65e1-48c3-8131-4343eb6c72c2" width="330">
</details>

### 퀴즈 만들기

주관식, O/X, 객관식 문제를 만들 수 있고, 문제마다 음악·이미지·텍스트·힌트와 정답 공개 화면을 넣을 수 있습니다.
**공개**로 바꾸면 유저 제작 퀴즈 목록에 올라갑니다.

| 항목 | 제한 |
|---|---|
| 퀴즈당 문제 수 | 50개 |
| 음악으로 쓸 영상 길이 | 20분 이하 |
| 문제 음악 재생 구간 | 60초, 반복 재생 5회 |
| 정답 음악 재생 구간 | 13초 |
| 이미지 | WebP 형식은 사용 불가 |

<p align="center">
  <img alt="웹 UI의 퀴즈 편집 화면 (예시 데이터)" src="docs/images/web-edit.png" width="700">
</p>

<details>
  <summary>디스코드 UI 스냅샷 보기</summary>
  <br>
  <img alt="퀴즈 만들기 화면 1" src="https://github.com/user-attachments/assets/565360a8-2681-4640-b816-412e26a99085" width="330">
  <img alt="퀴즈 만들기 화면 2" src="https://github.com/user-attachments/assets/416da5f6-e67e-4e46-aa6e-af71167d4bdc" width="330">
  <img alt="퀴즈 만들기 화면 3" src="https://github.com/user-attachments/assets/176e26ae-5c37-4ca4-b661-de2d66cd1bf1" width="330">
  <img alt="퀴즈 만들기 화면 4" src="https://github.com/user-attachments/assets/2e5d4ff7-4ae2-4a21-a22e-531565df7dac" width="330">
  <img alt="퀴즈 만들기 화면 5" src="https://github.com/user-attachments/assets/0bc5df2d-184e-4a2b-8b42-03aee7c5e51a" width="330">
  <img alt="퀴즈 만들기 화면 6" src="https://github.com/user-attachments/assets/a6c25729-1e71-48d4-baea-906000004589" width="330">
</details>

### 서버 옵션

서버마다 진행 방식을 바꿀 수 있습니다. 굵은 글씨가 기본값입니다.

| 옵션 | 값 | 설명 |
|---|---|---|
| 노래 재생 시간 | 5~60초 (**30초**) | 음악 퀴즈에서 노래를 들려주는 시간 |
| 힌트 요청 방식 | **투표**, 자동, 주최자 | 자동은 시간이 절반 남았을 때 보여줍니다 |
| 스킵 요청 방식 | **투표**, 주최자 | |
| 유사 정답 생성 | **사용**, 사용 안함 | `크레이지 아케이드`의 `크아`처럼 줄임말도 정답으로 인정 |
| 점수 채점 방식 | **고정 점수**, 남은 시간 비례 | |
| 정밀 오디오 자르기 | **사용**, 사용 안함 | 하이라이트로 보이는 부분을 찾아서 재생 |
| 메시지 입력 감지 | **사용**, 사용 안함 | 끄면 `/답` 명령어로만 정답을 받습니다 |
| 점수판 표시 인원 | **모두**, 1~10명 | |
| 정답 제출 기회 | **무제한**, 1~100번 | 문제마다 정답을 낼 수 있는 횟수 |

<details>
  <summary>스냅샷 보기</summary>
  <br>
  <img alt="서버 옵션 화면 1" src="https://github.com/user-attachments/assets/60712ebc-cf4f-436c-b600-6f27da0b4f4c" width="330">
  <img alt="서버 옵션 화면 2" src="https://github.com/user-attachments/assets/d459afe8-3c3d-4818-8de6-d5307a920d25" width="330">
</details>

### 공지/패치노트

새로운 기능이나 업데이트 소식은 메인 메뉴의 **공지/패치노트**에서 볼 수 있습니다.

<details>
  <summary>스냅샷 보기</summary>
  <br>
  <img alt="공지 화면 1" src="https://github.com/user-attachments/assets/bdd368b1-58a1-4154-9f3f-c705b1301183" width="330">
  <img alt="공지 화면 2" src="https://github.com/user-attachments/assets/bf3003e7-5fb2-4f85-bfbf-981f638d7e46" width="330">
</details>

---

## 최근 개선 사항

### 속도와 자원 사용

| 항목 | 전 | 후 |
|---|---|---|
| 로컬 퀴즈 문제 준비 (11MB 오디오) | 약 8초 | 약 9ms |
| 로컬 퀴즈 문제 준비 (0.7MB 오디오) | 약 0.6초 | 약 4ms |
| 5회 반복 문제 10개를 푼 뒤 열린 채 남는 파일 | 40개 | 0개 |
| 클러스터 하나가 열어 두는 로그 파일 | 48개 | 1개 |
| 퀴즈의 문제 목록 조회 | 16.5ms | 0.8ms |
| 태그로 랜덤 문제 200개 뽑기 | 155ms | 71ms |
| 서버 2,500개의 옵션 불러오기 | 쿼리 2,500번 | 쿼리 1번 |

DB 수치는 문제 약 9만 개를 넣은 테스트 DB에서 잰 값이라 실제 서버에서는 다를 수 있습니다.

### 고친 버그

- 웹에서 서버 옵션 화면을 열기만 해도 저장된 옵션이 기본값으로 덮어써지던 문제. 이제 웹에서 바꾼 옵션이 실행 중인 봇에도 바로 반영됩니다.
- 로컬 퀴즈 오디오가 거의 안 들리거나 다른 지점부터 재생되던 문제
- 새로 설치한 DB에서 퀴즈 문제가 저장되지 않던 문제
- 웹 API에서 에러가 나면 응답이 오지 않아 화면이 계속 로딩 중이던 문제
- 반복 재생을 기다리는 사이 문제가 끝나면 이전 문제의 소리가 뒤늦게 나오던 문제

### 이미 운영 중인 DB에 적용하기

새로 설치하면 `base.sql`에 모두 들어 있어서 필요 없습니다.
예전 버전으로 설치한 DB라면 저장소 폴더에서 아래 명령을 한 번 실행하세요. 봇을 끄지 않아도 되고, 여러 번 실행해도 괜찮습니다.

```bash
# 문제 반복 재생 컬럼 추가
sudo -u postgres psql -d quizbot3 -c "ALTER TABLE quizbot.tb_question_info ADD COLUMN IF NOT EXISTS question_audio_repeat integer DEFAULT 1;"

# 조회용 인덱스 추가
sudo -u postgres psql -d quizbot3 < auto_script/db_script/add_indexes.sql
```

---

## 설치

### 준비물

| 항목 | 내용 |
|---|---|
| 운영체제 | Ubuntu 22.04 LTS (x86_64) |
| 사양 | vCPU 1코어, 메모리 2GB, 디스크 10GB 이상 |
| Node.js | 22.12 이상 |
| 데이터베이스 | PostgreSQL 14 |
| 디스코드 봇 | [Discord Developer Portal](https://discord.com/developers/applications)에서 만든 봇의 토큰과 Client ID |

Developer Portal의 **Bot** 메뉴에서 **Message Content Intent**를 켜야 합니다. 꺼져 있으면 봇이 접속하지 못합니다.

### 자동 설치 (권장)

`ubuntu` 계정이 있는 Ubuntu 서버 기준입니다.

```bash
curl -fsSL https://raw.githubusercontent.com/PIXELZX0/discord-quizbot/master/auto_script/install_quizbot3.sh -o /tmp/install_quizbot3.sh
sudo bash /tmp/install_quizbot3.sh
```

설치 경로, Node.js 버전, 브랜치, 크론 등록 여부, DB 백업 파일, 스왑 크기를 차례로 물어봅니다. 설치 경로 말고는 Enter만 눌러도 됩니다.
패키지 설치부터 DB 생성, 빌드, systemd 서비스 등록까지 끝나면 [설정](#설정)으로 넘어가세요.

<details>
  <summary>설치 화면 보기</summary>
  <br>
  <img alt="자동 설치 진행 화면" src="https://github.com/user-attachments/assets/c463ac4d-ca14-4919-8972-9db22bb83192">
  <br>
  <img alt="자동 설치 완료 화면" src="https://github.com/user-attachments/assets/955c5d05-e30e-49a3-8093-af65603b81dd">
</details>

### 수동 설치

<details>
  <summary>수동 설치 방법 보기</summary>

#### 1. 패키지 설치

```bash
sudo apt update
sudo apt install -y git curl postgresql-14

curl -fsSL https://deb.nodesource.com/setup_22.x | sudo bash -
sudo apt install -y nodejs
```

#### 2. 소스 코드 받기

```bash
cd ~
git clone https://github.com/PIXELZX0/discord-quizbot.git quizbot3
cd quizbot3
```

이후 명령은 모두 이 폴더에서 실행합니다.

#### 3. 데이터베이스 만들기

```bash
sudo -u postgres psql -c "CREATE USER quizbot WITH PASSWORD '사용할_비밀번호';"
sudo -u postgres psql -c "CREATE DATABASE quizbot3 WITH OWNER quizbot;"
sudo -u postgres psql -d quizbot3 < auto_script/db_backup/base.sql
```

계정 이름은 꼭 `quizbot`으로 만드세요. 테이블이 `quizbot` 스키마에 있어서 다른 이름으로 접속하면 찾지 못합니다.
백업해 둔 DB가 있다면 `base.sql` 대신 그 파일을 넣으면 됩니다.

#### 4. 의존성 설치와 웹 UI 빌드

```bash
npm install
cp -R custom_node_modules/* node_modules/

# 노래 퀴즈에 쓰는 yt-dlp를 시스템 Python이 필요 없는 버전으로 교체
curl -fL -o node_modules/youtube-dl-exec/bin/yt-dlp https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_linux
chmod +x node_modules/youtube-dl-exec/bin/yt-dlp

# 웹 UI는 별도 프로젝트라 따로 빌드
(cd web-frontend && npm install && npm run build)
```

#### 5. 설정과 봇 빌드

[설정](#설정)을 따라 `config/private_config.json`을 만들고 `npm run build`를 실행합니다.

#### 6. 서비스 등록 (선택)

등록해 두면 서버가 재부팅돼도 봇이 다시 켜지고, `auto_script`의 시작·중지·업데이트·백업 스크립트를 쓸 수 있습니다.
서비스는 `ubuntu` 계정으로 실행됩니다. 다른 계정을 쓴다면 `quizbot3.service.template`의 `User=`를 바꾸세요.

```bash
echo "export QUIZBOT_PATH=\"$PWD\"" | sudo tee /etc/profile.d/quizbot_path.sh
sed "s|__QUIZBOT_PATH__|$PWD|g" auto_script/systemd/quizbot3.service.template | sudo tee /etc/systemd/system/quizbot3.service
sudo systemctl daemon-reload
sudo systemctl enable quizbot3
```

</details>

## 설정

### 봇 토큰과 DB

설치한 폴더에서 실행합니다.

```bash
cp config/private_config.example.json config/private_config.json
nano config/private_config.json
```

```json
{
    "BOT": {
        "TOKEN" : "봇 토큰",
        "CLIENT_ID" : "봇 Client ID",
        "KOREANBOT_TOKEN" : ""
    },
    "DB": {
        "HOST" : "localhost",
        "USER" : "quizbot",
        "PASSWORD" : "DB 비밀번호",
        "DATABASE" : "quizbot3",
        "PORT" : "5432"
    },
    "ADMIN_ID": "내 디스코드 유저 ID"
}
```

- `DB.HOST`: 봇과 같은 서버에 DB를 설치했다면 `localhost`입니다.
- `DB.PASSWORD`: 자동 설치를 했다면 `changepasswd`입니다. 운영하기 전에 `sudo -u postgres psql -c "ALTER USER quizbot WITH PASSWORD '새_비밀번호';"`로 바꾸고 여기에도 적어 주세요.
- `KOREANBOT_TOKEN`: 한국 디스코드 리스트 토큰입니다. 없으면 비워 두세요.
- `ADMIN_ID`: 관리자 기능을 쓸 계정입니다. 없으면 비워 두세요.

### 웹 UI 주소

`config/system_setting.js`에서 바꿉니다.

| 이름 | 기본값 | 설명 |
|---|---|---|
| `WEB_BASE_URL` | `http://localhost:4321` | 디스코드에 표시할 웹 UI 주소. **유저가 접속할 수 있는 주소로 꼭 바꿔야 합니다.** |
| `WEB_SERVER_PORT` | `4321` | 웹 서버 포트 |
| `SUPPORT_SERVER_URL` | 원작자 지원센터 | 지원센터 버튼이 여는 디스코드 초대 링크 |

웹 링크는 15분 동안 쓰지 않으면 만료됩니다.

### 설정 반영하기

봇은 빌드 결과물인 `dist/`로 실행됩니다. **설정이나 코드를 바꿨다면 다시 빌드하고 봇을 재시작해야 합니다.**

```bash
npm run build
```

## 실행과 운영

systemd 서비스로 등록했다면 아래 명령을 사용합니다.

```bash
sudo systemctl start quizbot3     # 시작
sudo systemctl stop quizbot3      # 중지
sudo systemctl restart quizbot3   # 재시작
sudo systemctl status quizbot3    # 상태 확인
journalctl -u quizbot3 -f         # 실시간 로그
```

서비스 없이 바로 실행하려면 `node dist/index.js`를 입력합니다. 소스 폴더의 `index.js`는 직접 실행할 수 없습니다.

### 업데이트

```bash
bash auto_script/server_script/quizbot_update.sh
sudo systemctl start quizbot3
```

업데이트할 브랜치를 물어보면 Enter를 눌러 현재 브랜치를 유지합니다. 최신 코드를 받아 빌드까지 마치지만 봇을 자동으로 켜지는 않습니다.
`config/system_setting.js`는 서버의 값을 그대로 유지하므로, 새로 생긴 설정이 있으면 직접 옮겨 적어야 합니다.

원본 저장소로 설치한 서버라면, 업데이트하기 전에 받아올 주소를 이 저장소로 한 번 바꿔 주세요.
업데이트한 뒤에는 [DB에도 변경 사항을 적용](#이미-운영-중인-db에-적용하기)해야 합니다.

```bash
git remote set-url origin https://github.com/PIXELZX0/discord-quizbot.git
```

### 정기 작업

자동 설치에서 크론 등록을 선택하면 아래 작업이 등록됩니다. (한국 시간)

| 시각 | 작업 | 스크립트 |
|---|---|---|
| 매일 9시, 21시 | yt-dlp 갱신과 봇 재시작 | `quizbot_stop.sh`, `update_yt-dlp.sh`, `quizbot_start.sh` |
| 매일 8시, 20시 | DB 백업 (7일간 보관) | `backup_script.sh` |
| 매주 월요일 0시 | 주간 플레이 횟수 초기화 | `reset_played_count_of_week.sh` |
| 매시 정각 | 5분 넘게 남아 있는 ffmpeg 정리 | `drop_ffmpeg.sh` |
| 3시간마다 | 메모리 캐시 비우기 | |

### 관리자 기능

`ADMIN_ID`로 지정한 계정은 `/quizmgr`로 관리자 패널을 열 수 있습니다.
신고 처리, 밴 목록, 유저 퀴즈, 공지, 점검 모드, 시즌을 관리합니다.

### 공식 퀴즈 추가

저장소에는 공식 퀴즈가 일부만 들어 있습니다. 직접 추가하려면 `resources/quizdata` 아래에 기존 퀴즈와 같은 구조로 폴더를 만들면 됩니다.
폴더 이름의 `&quiz`는 퀴즈라는 표시이고 `&icon=`은 메뉴에 보일 이모지입니다.

서버 이전 절차처럼 더 자세한 내용은 [`auto_script/정석 사용법.txt`](auto_script/정석%20사용법.txt)에 있습니다.

## 문제 해결

| 증상 | 확인할 것 |
|---|---|
| `Cannot find module '.../private_config.json'` | `config/private_config.json`을 만들고 `npm run build`를 실행했는지 확인합니다. |
| `Used disallowed intents` | Developer Portal에서 Message Content Intent를 켭니다. |
| `relation "tb_..." does not exist` | `base.sql`을 넣었는지, DB 계정 이름이 `quizbot`인지 확인합니다. |
| 웹 UI에 `Cannot GET /`만 나옴 | `web-frontend` 폴더에서 `npm install`과 `npm run build`를 실행합니다. |
| 웹 UI 링크가 열리지 않음 | `WEB_BASE_URL`이 외부에서 접속되는 주소인지, 포트가 열려 있는지 확인합니다. |
| 설정을 바꿔도 그대로임 | `npm run build`를 실행하고 봇을 재시작합니다. |
| 유튜브 노래만 재생되지 않음 | `sudo sh auto_script/server_script/update_yt-dlp.sh`로 yt-dlp를 갱신합니다. |
| 만든 문제가 저장되지 않음 | [이미 운영 중인 DB에 적용하기](#이미-운영-중인-db에-적용하기)의 명령을 실행합니다. |

## 개발

### 구조

```mermaid
flowchart LR
  user([디스코드 유저]) <--> cluster["클러스터 프로세스 여러 개<br/>quizbot/bot.js<br/>퀴즈 진행, 디스코드 UI"]
  browser([웹 브라우저]) <--> master["마스터 프로세스<br/>index.js<br/>웹 API, 멀티플레이 중계"]
  master <-- IPC --> cluster
  master --> db[(PostgreSQL)]
  cluster --> db
```

| 경로 | 내용 |
|---|---|
| `index.js` | 마스터 프로세스. 클러스터를 띄우고 웹 서버와 멀티플레이를 관리 |
| `quizbot/bot.js` | 클러스터 프로세스. 디스코드 이벤트 처리 |
| `quizbot/quiz_system/` | 퀴즈 세션과 진행 단계(준비, 출제, 정답, 종료) |
| `quizbot/quiz_ui/` | 디스코드 버튼·메뉴 화면 |
| `quizbot/managers/` | DB, 웹 API, 멀티플레이, 신고, 공지 등 |
| `utility/` | 로거, 오디오 구간 탐색 등 공용 코드 |
| `web-frontend/` | 웹 UI (React, Vite) |
| `config/` | 설정값과 화면 문구 |
| `resources/` | 공식 퀴즈, 효과음, 공지 |
| `auto_script/` | 설치·운영 스크립트와 DB 스키마 |
| `test/` | 자동 테스트 |

TypeScript와 JavaScript가 섞여 있습니다. `npm run build`가 `.ts`는 컴파일하고 `.js`는 그대로 복사해서 `dist/`를 만듭니다.

### 테스트

테스트에는 봇 토큰이나 DB가 필요 없습니다. 설정 파일은 예시를 복사한 것으로 충분합니다.

```bash
npm install
cp -n config/private_config.example.json config/private_config.json

npm test            # 전체 테스트
npm run lint        # 린트
npx tsc --noEmit    # 타입 검사
```

디스코드에서 직접 확인할 항목은 [`docs/TEST_CHECKLIST.md`](docs/TEST_CHECKLIST.md)에 정리되어 있습니다.

### 웹 UI 개발

봇을 실행한 상태에서 개발 서버를 띄우면 `/api` 요청이 봇의 웹 서버(4321 포트)로 전달됩니다.

```bash
cd web-frontend
npm install
npm run dev
```

디스코드에서 받은 웹 UI 링크의 주소 부분을 개발 서버 주소로 바꿔서 접속하면 됩니다. (`?token=...`은 그대로 유지)

## 원본 저장소와 라이선스

퀴즈봇은 원작자가 [OtterBK/discord-quizbot-v2](https://github.com/OtterBK/discord-quizbot-v2)에서 만들었고, 이 저장소는 그 코드를 바탕으로 합니다.
원본과 마찬가지로 [MIT License](License)로 배포됩니다.

원작자에게 질문이나 아이디어를 전하고 싶다면 아래로 연락해 주세요.

- Discord: `bokum_`
- Email: [otter6975@gmail.com](mailto:otter6975@gmail.com)
