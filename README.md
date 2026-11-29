# MY-ARCHIVE 95 OS

> Windows 95와 네오-브루탈리즘, Google Apps Script가 만난 개인 감상 기록 웹 OS

책, 음악, 영화·시리즈, 웹의 조각을 한 화면에 담는 감상 작업실입니다[cite: 3].

- **배포:** <https://nlasdnfkl2.github.io/MyArchive/>

---

## 주요 기능

- **아카이빙:** 감상 기록을 남기고 탐색·통계·공유까지 이어주는 나만의 서가[cite: 3]
- **과거와 현재의 만남:** 레트로 95 감성과 네오-브루탈리즘, 부팅 시퀀스와 3D 공간이 겹쳐지는 경험[cite: 3]
- **미니게임:** 작업 사이사이 숨을 고르는 작은 오락실[cite: 3]
- **커뮤니티:** 익명이나 별명으로 가볍게 건네는 감상의 한마디[cite: 3]

---

## 디렉터리 구조

```text
MyArchive/
├── css/
│   └── style.css             # 95와 브루탈리즘의 옷장
├── js/
│   ├── game/
│   │   ├── hilo.js           # 별점 하이로우
│   │   ├── minesweeper.js    # 8x8 지뢰밭
│   │   ├── sec-ret-sprites.js# SEC-RET 픽셀 조각
│   │   ├── sec-ret.js        # SEC-RET 방어선
│   │   ├── solitaire.js      # 카드 솔리테어
│   │   └── yut.js            # 레트로 윷놀이
│   ├── EXIT.js               # 현실 도피
│   ├── archive-app.js        # 감상 서가
│   ├── boot-animation.js     # 빛과 BIOS의 문턱
│   ├── boot-controller.js    # 흐름의 지휘자
│   ├── boot-login.js         # 조용한 로그온
│   ├── boot-wait.js          # 시작 전 찰나
│   ├── browser-app.js        # 또 다른 웹 창
│   ├── brutal-preloader.js   # 첫인상 프리로더
│   ├── community-app.js      # 감상 광장
│   ├── config.js             # 보이지 않는 실타래
│   ├── gamepack.js           # 오락실 열쇠
│   ├── jukebox.js            # 480p 주크박스
│   ├── print95.js            # 종이 위 기록
│   ├── recycle-bin.js        # 남은 온기의 휴지통
│   ├── setup-backup.js       # 마음을 챙기는 백업
│   ├── shell-builder.js      # 데스크톱 풍경
│   ├── visualizer.js         # 소리결의 빛
│   ├── win95-widgets.js      # 작은 위젯들
│   └── window-mgr.js         # 창의 질서
├── LICENSE                   # 약속의 글
├── README.md                 # 안내서
├── index.html                # 첫 페이지
└── test.txt                  # 실험
