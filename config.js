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
  episodeCode: "EP.02",
  episodeTitle: "막차 이후의 0번 승강장",
  subjectId: "SUBJECT #0404",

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
  },
};
