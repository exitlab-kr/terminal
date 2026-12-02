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
  },
};
