/**
 * EXIT LAB Web Terminal Configuration
 *
 * EP02 영상 업로드 완료 후 아래 YouTube Video ID만 입력하고 git push 하시면
 * 키패드(0404) → N2_A1, 무전기(104.4) → N3_SECRET 자동 이동이 즉시 활성화됩니다.
 */
window.EXITLAB_CONFIG = {
  channelName: "EXIT LAB",
  channelHandle: "@exitlab_kr",
  channelUrl: "https://www.youtube.com/@exitlab_kr",
  // 무료 방문자·결과복사 추적용 Google Analytics 4 측정 ID (예: "G-XXXXXXXXXX", 미입력 시 비활성)
  ga4MeasurementId: "G-MBP5DK2CF1",
  episodeCode: "EP.02",
  episodeTitle: "막차 이후의 0번 승강장",
  subjectId: "SUBJECT #0404",

  // EP01 《자정의 404호》 YouTube Video ID
  ep01: {
    episodeCode: "EP.01",
    episodeTitle: "자정의 404호",
    youtubeIds: {
      N0_INTRO: "Vf6WHLdlaHE",
    },
  },

  // EP02 실제 업로드된 YouTube Video ID (2026-12-03 반영 완료)
  youtubeIds: {
    N0_INTRO: "tebDm4iuQPI",
    N2_A1: "W5WbjEpcnuk",      // ep02_panel (0404) 정답 리다이렉트 목적지
    N3_SECRET: "uRM3Hsy-lbQ",  // ep02_radio (104.4 MHz) 정답 리다이렉트 목적지
  },

  // EP03 《멈춰버린 13층의 엘리베이터》 YouTube Video ID (2026-12-03 반영 완료)
  ep03: {
    episodeCode: "EP.03",
    episodeTitle: "멈춰버린 13층의 엘리베이터",
    theme: "elevator_terminal",
    youtubeIds: {
      N0_INTRO: "D7scTowSzE8",
      N2_A1: "__AcZ82Udj8",
      N2_C1: "ANG3KoGp1Uc",
      N3_TRUE: "LC3INufIpRw",    // ep03_keypad (0413) 트루 엔딩 목적지
      N3_HIDDEN: "nOD7wsxDi98",  // ep03_keypad (1309) 히든 R층 엔딩 목적지
    },
  },

  // EP04 《고시원 302호: 벽 너머의 거짓말》 YouTube Video ID (2026-12-04 반영 완료)
  ep04: {
    episodeCode: "EP.04",
    episodeTitle: "고시원 302호: 벽 너머의 거짓말",
    theme: "gosiwon_notebook",
    youtubeIds: {
      N0_INTRO: "dPT553GV500",
      N2_GATE: "dc-B50FEc3I",
      N3_TRUE: "JI8QInCm2nM",    // 303호 협조 옥상 자물쇠 0305 탈출 목적지
      N3_HIDDEN: "rY6P34ET-cA",  // True Gatekeeping: 추리 수첩 히든 탭(0404) 전용 개방 링크
    },
  },

  // EP05 《1998년과 오늘이 겹치는 비디오 대여점》 YouTube Video ID (2026-12-09 반영 완료 · 12/18 19:00 자동 허브 개방)
  // ※ N3_HIDDEN은 평문 스포일러 차단을 위해 encryptedHiddenId (0404 키 XOR+Base64)로만 등록합니다.
  ep05: {
    episodeCode: "EP.05",
    episodeTitle: "1998년과 오늘이 겹치는 비디오 대여점",
    theme: "videoshop_dos",
    releaseAt: "2026-12-18T19:00:00+09:00",
    youtubeIds: {
      N0_INTRO: "DfKdkebCRys",
      N2_GATE: "n_21mBpm4fE",
      N3_TRUE: "olvZU5_7GlM",
    },
  },

  // EP06 《봉인된 학교 방송실: 4교시 종이 울리지 않는다》 (2026-12-13 반영 완료 · 12/25 19:00 자동 허브 개방)
  // ※ N3_HIDDEN은 평문 스포일러 차단을 위해 encryptedHiddenId (0404 키 XOR+Base64)로만 등록합니다.
  ep06: {
    episodeCode: "EP.06",
    episodeTitle: "봉인된 학교 방송실: 4교시 종이 울리지 않는다",
    theme: "broadcast_room_pa",
    releaseAt: "2026-12-25T19:00:00+09:00",
    youtubeIds: {
      N0_INTRO: "NDoDpu6HZ68",
      N2_GATE: "gsnf16OO0ao",
      N3_TRUE: "hBNwfTDd-jQ",
    },
  },

  // EP07 《폐쇄된 야간 종합병원: 제4병동 MRI실》 (2027-01-01 19:00 자동 허브 개방)
  // ※ N3_HIDDEN은 평문 스포일러 차단을 위해 encryptedHiddenId (0404 키 XOR+Base64)로만 등록합니다.
  ep07: {
    episodeCode: "EP.07",
    episodeTitle: "폐쇄된 야간 종합병원: 제4병동 MRI실",
    theme: "hospital_ward4_mri",
    releaseAt: "2027-01-01T19:00:00+09:00",
    youtubeIds: {
      N0_INTRO: "EKeeRW0u11Q",
      N3_TRUE: "U-qZN1DhcKQ",
    },
  },

  puzzles: {
    ep02_panel: {
      answer: "0404",
      targetNode: "N2_A1",
      targetLabel: "[EP.02] 열린 상단 점검 커버 내부의 밸브와 열쇠를 확인한다",
    },
    ep02_radio: {
      answerFreq: 104.4,
      tolerance: 0.15,
      targetNode: "N3_SECRET",
      targetLabel: "[EP.02] 멈춰 선 열차의 기관실 무전기 주파수를 확인한다",
    },
    ep03_tuner: {
      theme: "elevator_terminal",
      minFreq: 120.0,
      maxFreq: 138.0,
      startFreq: 126.4,
      answerFreq: 130.9,
      tolerance: 0.15,
      derivedCode: "0413",
      hiddenHintCode: "1309",
    },
    ep03_keypad: {
      theme: "elevator_terminal",
      branches: {
        "0413": {
          ending: "true",
          targetNode: "N3_TRUE",
          floorCode: "G-EXIT",
          title: "오버라이드 코드 0413 승인!",
          subtitle: "비상 제동 해제 완료 — 지상 비상구 계단 연결층으로 이동합니다.",
          buttonLabel: "지상 비상구 탈출 영상으로 이동",
        },
        "1309": {
          ending: "hidden",
          targetNode: "N3_HIDDEN",
          floorCode: "R-ADMIN",
          title: "관리자 코드 1309 승인 — R층 개방!",
          subtitle: "최상층 관제 서버실(R층) 전용 히든 경로가 열렸습니다.",
          buttonLabel: "관리자 R층 히든 엔딩으로 직행",
        },
      },
    },
    ep04_notebook: {
      theme: "gosiwon_notebook",
      liarId: "manager",
      validEvidencePairs: [
        ["E3", "E4"],
        ["E4", "E5"],
      ],
      rooftopCode: "0305",
      hiddenCode: "0404",
      suspects: [
        {
          id: "301",
          name: "301호 공시생",
          place: "302호 옆방 · 합판 벽 너머",
          tags: ["23:50 세탁기 가동", "00:20 옆방 쿵 소리", "00:40 빨래 수거"],
          quote: "\"23:50에 세탁기 돌려놓고 방에만 있었어요. 00:20쯤 옆방에서 쿵 소리 났고, 00:40에 빨래 꺼내러 나갔을 땐 아무도 없었어요.\"",
        },
        {
          id: "303",
          name: "303호 야간 알바",
          place: "맞은편 방 · 문틈 걸쇠 너머",
          tags: ["00:15 빗속 귀가", "00:22 옥상 계단 발소리"],
          quote: "\"비 와서 편의점 들렀다 00:15에 우산 쓰고 들어왔는데, 00:22쯤 누가 복도 끝 옥상 계단으로 뛰어 올라가는 발소리를 들었어요.\"",
        },
        {
          id: "manager",
          name: "고시원 총무",
          place: "복도 끝 · 불투명 유리창 너머",
          tags: ["00:00~00:30 총무실 체류", "00:26 302호 자진 퇴실"],
          quote: "\"00:00부터 00:30까지 계속 총무실에 있었어. 302호 학생은 00:26에 자기 신발이랑 우산 챙겨서 현관으로 직접 나가던데?\"",
        },
      ],
      evidences: [
        {
          id: "E1",
          title: "세탁실 수기 보드 & 바구니",
          detail: "화이트보드에 '301호 23:50' 기록. 표준 45분 코스(00:35 종료) 직후 갓 빤 축축한 빨래 확인.",
        },
        {
          id: "E2",
          title: "00:12 편의점 영수증 & 303호 젖은 우산",
          detail: "복도 쓰레기통의 00:12 편의점 영수증과 신발장 303호 칸의 물기 떨어지는 젖은 검은 우산.",
        },
        {
          id: "E3",
          title: "신발장 302호 칸 (운동화 & 마른 우산)",
          detail: "비가 세차게 쏟아지는데도 신발장 302호 칸에 친구의 운동화와 물기 하나 없는 마른 우산이 그대로 잔류.",
        },
        {
          id: "E4",
          title: "총무실 4분할 흑백 CCTV 화면",
          detail: "00:18 총무실 문 개방(우비 착용 외출) 및 00:26 우비+실내 슬리퍼 차림으로 현관문만 열었다 닫는 장면 포착.",
        },
        {
          id: "E5",
          title: "302호 걸쇠 낚싯줄 & 빈 예비열쇠 걸이",
          detail: "방문 안쪽 걸쇠의 투명 낚싯줄 마찰 흔적과 총무실 나무 열쇠 걸이판에 비어 있는 302호 예비 쇠열쇠 자리.",
        },
      ],
    },
    // EP05 《은하비디오 DOS 관리 v2.4》 — SHA-256 해시 검증 + XOR/Base64 복호화 (F12 평문 스포일러 0%)
    ep05_dos: {
      theme: "videoshop_dos",
      systemTitle: "은하비디오 대여·연체 관리 시스템 v2.4",
      systemDate: "1998-11-14",
      // Normalized "<CASE>|<HHMM>" SHA-256 hash & XOR+Base64 encrypted settlement code
      trueComboSha256: "27c2240e424cf9159143361edd38ddb069a45061e41a4a60d3068b1a2ef0dde7",
      encryptedTrueCode: "cgkABg==",
      // 4-digit member code SHA-256 hash & XOR+Base64 encrypted archive memo + N3_HIDDEN video ID
      hiddenCodeSha256: "12d9634a066ef75f5c94fc8b7cc77250f4fbf254b79fe7252e36dc22d0b6d40c",
      encryptedHiddenMemo: "DgoQb9qMgN+AtBDfg4DagLBpENmquNyvoBQAAAAAENawoBB1Ynd4fWZxEGIdDQgUHxTbh4TehLTdoZgOENiJgNyuhNm0hBDfgKUQ2IKU3JSsFNy3sdiupBAbENiTiNypqA4Q3oWY3aylFATZp5Dbp6wU27mA2bGYENm1uNyphNmksBDehaTchoQU3L+sFNuEqN+jqNy/rBRjYH9kEAfcgLgU27iw3oiEENmrsBBxenFzYBDYu5Ddork=",
      encryptedHiddenId: "SQV/VWVaXQUdAl8=",
      dailyLogs: [
        { time: "21:00", level: "OK", text: "정상 마감 점검 완료" },
        { time: "22:??", level: "WARN", text: "[오류: 시각 섹터 손상 — 현장 CCTV 테이프 확인 필요 / F3 복구]" },
        { time: "23:40", level: "ERR", text: "비정상 강제 종료 — 마감 정산 전표 손실 (AUTOEXEC.BAT 복구 모드 진입)" },
      ],
      shelfCategories: [
        { code: "A", genre: "액션 / 모험", range: "A-101 ~ A-180", note: "좌측 1번 진열대" },
        { code: "B", genre: "공포 / 스릴러", range: "B-101 ~ B-140", note: "좌측 2번 진열대" },
        { code: "C", genre: "드라마 / 멜로", range: "C-101 ~ C-160", note: "우측 1번 진열대" },
        { code: "F", genre: "가족 영화", range: "F-101 ~ F-150", note: "우측 2번 진열대 중앙" },
      ],
    },
    // EP06 《서원고 교내 방송·종소리 관리기 v1.8》 — SHA-256 해시 검증 + XOR/Base64 복호화 (평문 스포일러 0%)
    ep06_pa: {
      theme: "broadcast_room_pa",
      systemTitle: "서원고 교내 방송·종소리 관리기 v1.8",
      roomLabel: "본관 3층 방송조정실 (PC-PA01)",
      // Period 4 start HHMM SHA-256 & XOR+Base64 unlock message
      chimeCodeSha256: "bc10b57514d76124b4120a34db2224067fed660b09408ade0b14b582946ff2fc",
      encryptedChimeMsg: "BduBoN26qBgAAA4EARgU3K+h37+oEdiStN2yvNqXmBDdqbzcpIwU3IaZ2La9EdiptdqXvBAR2Lip2rupEdqTuN2sgN2wnRTcr5HeiLndqYQR3KGE3ZGo26Gp2Ke53b6F2rq827qVGhBqAxoQ24SY3KacFNuBmNi2kBHfgrXcvowR3K2l3ayMbRHct53dpqTcta0U3JGk2LOwEd6Fnd2jnREA3oOC3am0Ed2wkNyyqd2kqdi0id2upB8=",
      // Safe zone & shorted danger zone SHA-256 ("ZONE|<num>") + XOR+Base64 safe zone unlock message
      safeZoneSha256: "38803fbc5fef14d2fd76c44296eef0a2c4cfa19800456c062b3664ec712fa0b4",
      dangerZoneSha256: "2672a79a208cfb2893d785177d54e648fa66da763eb15d49e09603aa358ad898",
      encryptedSafeZoneMsg: "b6T8zVzf7+Oi0tEVt9bbqeGNYG98qOmsscrKZZeG76TBwVz37W9/qcSAeqTF/JCS26PF4VzZ/c6jw8kVttj+r86FeqPu0JC2225uqfStscDXZZeS0qPT8ZG09qTv2Vze0fai4v3Z0eui0uwVsPriqd2FeqPU0ZCH96PTwVzZ3O6i8+DYz+9uqfSteqPQzZC/76TFzZe+/mE=",
      // Hidden admin archive code SHA-256 + XOR+Base64 memo + N3_HIDDEN video ID (set after YouTube upload)
      hiddenCodeSha256: "12d9634a066ef75f5c94fc8b7cc77250f4fbf254b79fe7252e36dc22d0b6d40c",
      encryptedHiddenMemo: "a2d1d2R7YhRjGQAAENirpNuHiBTcqbzYtIUQ3oiE25WtFNyqkN6IvBDZpYDclKxpENi0qNyvoN6DlBDfgJ3cspHYu5AQ1rCgEHFofWQUfHVyFNypvNmmkRDfgKzcqaEU3L+U2aesEN6FmNyjnRRjGQAAEPaHFNyjgN6DsBDeiITbla0OEAAAAN2siBTSsqIUAN+CvBDYuo3ahKXYrpEQ1ramEAUDchDWtqYQBwAG3ayIFNKyohTcqbDZpazbjbTfpKDcrJQcZhkJDBkU0rKiFNuEmdi2ldy/lBxjGQAAGQ==",
      encryptedHiddenId: "Al1qW1sGBF8dY1s=",
      systemAlerts: [
        { code: "ERR-04", level: "err", text: "4교시 자동 종소리 송출 오류 — 수동 마이크 출력 자동 잠금 중" },
        { code: "WARN-PA", level: "warn", text: "교내 방송 구역 6개소 중 다수 회선 고장 신고 접수 (수리 일지 대조 요망)" },
        { code: "TIP-01", level: "info", text: "오류 교시 예약 취소 후 정상 구역 버튼 1개만 단독 선택하십시오" },
      ],
    },
    // EP07 《한빛종합병원 제4병동 EMR · MRI 안전 제어 v2.1》 — SHA-256 + XOR/Base64 (평문 스포일러 0%)
    ep07_mri: {
      theme: "hospital_ward4_mri",
      systemTitle: "한빛종합병원 제4병동 EMR · MRI 제어 v2.1",
      roomLabel: "구관 지하 2층 영상의학과 MRI 제어실 (EMR-04)",
      magnetCodeSha256: "60f256c7ccbc748036024fa0440e45fe1574db20a874e4041a16faf0105a01ff",
      encryptedMagnetMsg: "fGJ7F92uotu1rRLbpLjel7UQ36KF3JKrEdyrs9qTvhfTsKYX3a6m3JSoEtuvoNiPgdyskhEAHAdlEBrctInetLgQ3qK53JKz2qODF92QotyigRsZEdyvg92QrhdqAhwX2om227Kx2IKdENiHrduCnmwQ37Sc3KWn3bSuF92sktusjN+irRDel6TcsbYR3ISr24We3JSMEtumnN68nNy5q92olhk=",
      safeExitSha256: "869854982ecf0a0e96d9ebe807c4891b507eb07fa6352d6f56fdccd0df18e0c1",
      encryptedSafeExitMsg: "cbP73Fze8PSlw9EcqMPNv9WAZbTX8ZeNwXii5OTY292j4dAUh+9puNu0qdvIdJeNwbTK1Vze9tyi39QUqf/IufqBbHilz+ze9/FpuOKUr+DBdJGh8bTpyFzY3Nyi9/AVZbTo5JCu7LXc4JCTwXgEBjXYzvxpv+6QqNbxdJeNwbTK1ZeY/bTV6JeV2Xik1/TY88SkweTYweClzuga",
      hiddenCodeSha256: "12d9634a066ef75f5c94fc8b7cc77250f4fbf254b79fe7252e36dc22d0b6d40c",
      encryptedHiddenMemo: "a9m2gd2hmRTagLDYgIQQ3oiE25WtFNK0pBRjYXJ+dXdkFBMEBAQEaRAAAADdrIgU2oaZ35aYEPaHFADfgrwQ2LqN2oSl2K6REPaHFAEH3IyFFGLehLTclKzYu5AQ9ocU2oGc2KeZEGcdBAQU8oMQ2JCoBN+Dpdu7qRTbs7zZvLgQ3oK03JKtFNyttN+TuB4U3IGs2JKxEN6FmNyjnRQX2JCoAN6EtNyMkd6FmRhndXdke2IUAAQZE9yojN+RqBDYrYDagLDZpZ3bv7jfu5Ae",
      encryptedHiddenId: "AnpXUAgDYUNhUFs=",
      exitZones: [
        { num: "1", name: "1번 구역", desc: "구관 방사선실 연결 복도" },
        { num: "2", name: "2번 구역", desc: "중앙 엘리베이터 · 계단 홀" },
        { num: "3", name: "3번 구역", desc: "지하 설비 기계실 통로" },
        { num: "4", name: "4번 구역", desc: "후면 장비 반입구 (MRI실 통과)" },
      ],
      systemAlerts: [
        { code: "MAG-95", level: "err", text: "철거 전 감자 95% 대기 중 — 잔류 자기장 활성 (금속 반입 절대 금지)" },
        { code: "DOOR-B2", level: "warn", text: "21:00 야간 방화 셔터 일괄 잠금 · 지하 2층 비상 출구 원격 개방 대기" },
        { code: "GUIDE", level: "info", text: "장비 점검 일지에서 최종 안전 점검 날짜 4자리를 확인해 자석을 해제하십시오" },
      ],
    },
  },
};
