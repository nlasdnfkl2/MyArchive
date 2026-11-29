# MY-ARCHIVE 95 OS

> Windows 95 + Neo-Brutalism 데스크톱과 Google Apps Script 백엔드를 결합한 개인 문화·예술 감상 기록 웹 OS

도서, 음악, 영화·시리즈, 웹 콘텐츠 감상 기록을 한 데스크톱 환경에서 등록·탐색·재생·통계·공유할 수 있는 웹 워크스테이션입니다[cite: 3].

- **배포:** <https://nlasdnfkl2.github.io/MyArchive/>

---

## 주요 기능

- **아카이빙:** 도서·음악·영화·시리즈·웹 콘텐츠 감상 기록의 등록, 탐색, 타임라인 조회, 평점·통계 확인 및 공유 기능을 지원하며 로컬 캐시와 Google Apps Script 백엔드로 데이터를 연동합니다[cite: 3].
- **과거와 현재의 만남:** 고전 Windows 95 UI와 네오-브루탈리즘 디자인의 조화를 바탕으로 프리로더·3D CRT 부팅·BIOS·스플래시·로그온 시퀀스, 멀티 윈도우 매니저(`window-mgr.js`), 위젯(`win95-widgets.js`), 주크박스(`jukebox.js`), 비주얼라이저(`visualizer.js`), 내장 브라우저(`browser-app.js`), 인쇄/휴지통/백업 유틸리티 및 `EXIT.js` 관리자 시점 3D 월드까지 제공합니다[cite: 3].
- **미니게임:** 고전 Windows OS 환경에서 즐길 수 있는 바탕화면 전용 **SEC-RET** 턴제 리턴 디펜스(`sec-ret.js`, `sec-ret-sprites.js`)와 **GAMEPACK95.EXE** 통합 실행기(`gamepack.js`) 기반의 **카드 솔리테어 95**, **지뢰찾기 95 (8x8)**, **레트로 윷놀이 vs AI**, **작품 별점 하이로우**를 탑재했습니다[cite: 3].
- **커뮤니티:** 자신의 감상 기록과 이야기를 익명 또는 별명으로 자유롭게 공유하고 둘러볼 수 있는 공개 공간(`community-app.js`)을 제공합니다[cite: 3].

---

## 디렉터리 구조

```text
MyArchive/
├── css/
│   └── style.css             # Windows 95 + 네오 브루탈리즘 테마 및 레이아웃 스타일
├── js/
│   ├── game/
│   │   ├── hilo.js           # 작품 별점 하이로우 미니게임
│   │   ├── minesweeper.js    # 지뢰찾기 95 (8x8) 미니게임
│   │   ├── sec-ret-sprites.js# SEC-RET 턴제 디펜스 도트 스프라이트 리소스
│   │   ├── sec-ret.js        # 바탕화면 전용 SEC-RET 턴제 리턴 디펜스 로직
│   │   ├── solitaire.js      # 카드 솔리테어 95 미니게임
│   │   └── yut.js            # 레트로 윷놀이 vs AI 미니게임
│   ├── EXIT.js               # 우측 하단 비상구 아이콘 및 3D 도서관 관리자 시점 월드
│   ├── archive-app.js        # 감상 기록 등록·탐색·타임라인·통계 아카이브 앱
│   ├── boot-animation.js     # 3D CRT 모니터 애니메이션, BIOS POST 및 텍스트 SETUP 화면
│   ├── boot-controller.js    # 프리로더 대기·부팅 단계 전환·음악 제어 라이프사이클 컨트롤러
│   ├── boot-login.js         # 부팅 로그온 및 사용자 프로필/계정 전환 화면
│   ├── boot-wait.js          # 부팅 대기 및 오디오/전환 보조 로직
│   ├── browser-app.js        # 내장 레트로 웹 브라우저 및 외부 링크/검색 연동
│   ├── brutal-preloader.js   # 초기 로딩 프리로더 화면 제어
│   ├── community-app.js      # 공개 감상 공유 커뮤니티 게시판 앱
│   ├── config.js             # Google Apps Script 엔드포인트 및 전역 환경 설정
│   ├── gamepack.js           # GAMEPACK95.EXE 통합 미니게임 런처
│   ├── jukebox.js            # 480p ABR 주크박스, 음향 시각화, 앨범아트 및 영상 토글
│   ├── print95.js            # 레트로 감상 기록·노트 인쇄 미리보기 유틸리티
│   ├── recycle-bin.js        # 삭제 항목 복구·비우기 휴지통 유틸리티
│   ├── setup-backup.js       # 로컬/외부 데이터 백업 및 복원 마법사
│   ├── shell-builder.js      # 데스크톱 아이콘, 시작 메뉴, 작업표시줄 셸 DOM 구성
│   ├── visualizer.js         # 오디오/감상 스펙트럼 비주얼라이저 앱
│   ├── win95-widgets.js      # 바탕화면 위젯(CD Player, Mood Music AI 등) 및 동기화
│   └── window-mgr.js         # 멀티 윈도우 포커스·이동·최소화/닫기 윈도우 매니저
├── LICENSE                   # 프로젝트 라이선스 파일
├── README.md                 # 프로젝트 소개 및 사용 안내 문서
├── index.html                # 메인 엔트리 HTML 및 스타일·스크립트 로더
└── test.txt                  # 테스트용 메모 파일
