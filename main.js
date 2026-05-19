/**
 * 두뇌 활짝! 틀린그림 찾기 - 메인 게임 스크립트
 * 시니어 어르신들을 위한 부드럽고 가독성 높은 인터랙션 설계
 */

// ==================== [1] 게임 상태 및 설정 ====================
let gameState = {
  currentScreen: 'home',      // home, mode, game
  mode: 'healing',            // healing (시간무제한), normal (제한시간 90초)
  currentStage: 0,            // 0 ~ 2 스테이지
  foundIndices: [],           // 찾은 틀린 부분 인덱스 목록 (0~4)
  timeLeft: 90,               // 일반 모드 남은 시간 (초)
  timerId: null,
  hintsRemaining: 3,
  soundEnabled: true,
  isProcessingClick: false,   // 연타 오작동 방지
  maxStages: 3
};

// 따뜻하고 격려 가득한 시니어 전용 피드백 메시지 목록
const CHEER_MESSAGES = {
  start: [
    "느긋하게 마음을 편하게 가지시고 눈을 크게 떠보세요! 😊",
    "틀려도 괜찮으니 천천히 찾아보세요. 두뇌가 아주 좋아하고 있답니다! 🌸",
    "그림의 위쪽부터 차례대로 훑어보시면 더 잘 보여요! 💡"
  ],
  correct: [
    "와! 참 잘하셨습니다! 대단한 관찰력이셔요! 👍",
    "역시 대단하십니다! 찾으시는 솜씨가 일품이에요! 🌟",
    "뇌가 활짝 깨어나고 있습니다. 정말 잘하셨어요! 🧠✨",
    "아주 어려운 부분이었는데 기가 막히게 찾으셨네요! 👏"
  ],
  wrong: [
    "괜찮습니다! 실수해도 아무 일 없어요. 다시 한번 볼까요? 🧡",
    "아쉽네요! 하지만 집중하시는 그 모습이 이미 100점입니다! 🌱",
    "그림을 조금 더 넓게 살펴보면 숨겨진 차이가 보일 거예요! 🔍"
  ],
  hint: [
    "자, 반짝이는 노란 동그라미를 보며 찾아보세요! 💡",
    "힌트 요정이 알려주는 곳을 꾹 눌러볼까요? 🧚"
  ]
};

// 스테이지별 틀린 부분 좌표 및 정보 정의 (800x480 해상도 기준)
const STAGE_CONFIGS = [
  {
    title: "제 1 단계: 평화로운 시골 고향집 🏡",
    hints: [
      "마당 구석에 있는 수동 물펌프의 몸통 색깔을 비교해 보세요.",
      "기와지붕 오른쪽 위에 솟아 있는 굴뚝에서 피어나는 연기를 보세요.",
      "마당 왼쪽 PERSIMMON(감) 나무 위에 열린 먹음직스러운 주황색 감의 위치를 보세요.",
      "파란 하늘을 평화롭게 날아다니는 귀여운 새가 있는지 보세요.",
      "마당 한가운데 옹기종기 모여 있는 장독대 항아리 개수를 세어보세요."
    ],
    diffs: [
      { index: 0, cx: 560, cy: 330, name: "물펌프 색상 (초록 vs 빨강)" },
      { index: 1, cx: 680, cy: 120, name: "굴뚝 연기 (있음 vs 없음)" },
      { index: 2, cx: 212, cy: 170, name: "감나무 열매 (있음 vs 없음)" },
      { index: 3, cx: 350, cy: 100, name: "하늘의 아기새 (있음 vs 없음)" },
      { index: 4, cx: 465, cy: 360, name: "작은 장독 (있음 vs 없음)" }
    ]
  },
  {
    title: "제 2 단계: 아늑한 할머니의 방 🌸",
    hints: [
      "벽에 걸린 둥근 나무 시계의 시곗바늘이 가리키는 시간을 보세요.",
      "둥근 창문 너머 밤하늘의 둥글둥글 보름달 모양을 잘 보세요.",
      "따뜻한 찻잔 위로 모락모락 올라오는 뜨거운 김이 보이는지 보세요.",
      "방바닥 구석에 웅크려 꿀잠을 자고 있는 고양이 털 색깔을 보세요.",
      "방바닥에 놓인 폭신한 원형 방석의 알록달록한 문양을 서로 비교해 보세요."
    ],
    diffs: [
      { index: 0, cx: 170, cy: 110, name: "시계 바늘 (3시 vs 6시)" },
      { index: 1, cx: 480, cy: 140, name: "창밖의 달 (보름달 vs 초승달)" },
      { index: 2, cx: 338, cy: 320, name: "찻잔의 김 (있음 vs 없음)" },
      { index: 3, cx: 670, cy: 375, name: "고양이 색깔 (주황 vs 회색)" },
      { index: 4, cx: 480, cy: 390, name: "방석 무늬 (꽃무늬 vs 줄무늬)" }
    ]
  },
  {
    title: "제 3 단계: 행복 가득 꽃 피는 정원 🌻",
    hints: [
      "하늘 높이 둥둥 떠서 방긋 웃는 해님의 얼굴 모양을 서로 보세요.",
      "울타리 왼쪽에 쑥 자라난 커다란 해바라기 키를 서로 비교해 보세요.",
      "꽃들 사이를 살랑살랑 예쁘게 날아다니는 나비의 날개 색깔을 보세요.",
      "나무 벤치 위에 다소곳이 놓여 있는 모자 모양을 잘 보세요.",
      "꽃밭에 물을 주는 파란 물뿌리개의 색깔을 서로 비교해 보세요."
    ],
    diffs: [
      { index: 0, cx: 700, cy: 90, name: "해님 표정 (웃음 vs 선글라스)" },
      { index: 1, cx: 140, cy: 260, name: "해바라기 크기 (키다리 vs 꼬마)" },
      { index: 2, cx: 330, cy: 200, name: "나비 색상 (분홍 vs 하늘색)" },
      { index: 3, cx: 505, cy: 325, name: "벤치 위 모자 (밀짚모자 vs 빨간모자)" },
      { index: 4, cx: 340, cy: 390, name: "물뿌리개 색상 (파랑 vs 초록)" }
    ]
  }
];

// ==================== [2] Web Audio API 사운드 발전기 ====================
// 외부 MP3 리소스 없이도 청명한 실버 효과음을 생성합니다.
const soundEngine = {
  ctx: null,

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    // iOS 사운드 해제를 위한 오디오 컨텍스트 재개
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },

  // 청명한 국화 실로폰 벨소리 (정답!)
  playCorrect() {
    if (!gameState.soundEnabled) return;
    this.init();
    
    const now = this.ctx.currentTime;
    // C5(도), E5(미), G5(솔), C6(높은도) 실로폰 아르페지오
    const freqs = [523.25, 659.25, 783.99, 1046.50];
    
    freqs.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.type = 'sine'; // 아주 맑은 정현파
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      
      gain.gain.setValueAtTime(0, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.45);
      
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.5);
    });
  },

  // 부드럽고 묵직한 트롬본 저음 (틀렸을 때 - 깜짝 놀라지 않게 부드럽게 설계)
  playWrong() {
    if (!gameState.soundEnabled) return;
    this.init();
    
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'triangle'; // 자극적이지 않고 부드러운 파형
    osc.frequency.setValueAtTime(170, now);
    osc.frequency.linearRampToValueAtTime(110, now + 0.25);
    
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    
    osc.start(now);
    osc.stop(now + 0.3);
  },

  // 따뜻하고 웅장한 가락 팡파르 (스테이지 클리어!)
  playClear() {
    if (!gameState.soundEnabled) return;
    this.init();
    
    const now = this.ctx.currentTime;
    // 도-미-솔 코드 화음의 계단식 상승
    const chords = [
      [261.63, 329.63, 392.00], // C
      [349.23, 440.00, 523.25], // F
      [392.00, 493.88, 587.33], // G
      [523.25, 659.25, 783.99, 1046.50] // C-octave
    ];
    
    chords.forEach((chord, step) => {
      const time = now + step * 0.25;
      chord.forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        
        gain.gain.setValueAtTime(0, time);
        gain.gain.linearRampToValueAtTime(0.06, time + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.7);
        
        osc.start(time);
        osc.stop(time + 0.8);
      });
    });
  },

  // 전체 최종 만점 성공 팡파르
  playAllComplete() {
    if (!gameState.soundEnabled) return;
    this.init();
    
    const now = this.ctx.currentTime;
    const notes = [
      523.25, 587.33, 659.25, 698.46, 783.99, 880.00, 987.77, 1046.50,
      1046.50, 987.77, 880.00, 783.99, 698.46, 659.25, 587.33, 523.25
    ];
    
    notes.forEach((freq, idx) => {
      const time = now + idx * 0.12;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.type = (idx >= 8) ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, time);
      
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.08, time + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.3);
      
      osc.start(time);
      osc.stop(time + 0.35);
    });
  }
};

// ==================== [3] 정교한 SVG 테마 일러스트 제작기 ====================
const svgRenderer = {
  // [스테이지 1] 평화로운 시골 고향집
  getStage1(isRight) {
    const showPumpColor = isRight ? '#b91c1c' : '#0f766e'; // 0번 차이: 물펌프 색깔 (빨강 vs 초록)
    const showSmoke = !isRight; // 1번 차이: 굴뚝 연기 (오른쪽 없음)
    const showFruit = !isRight; // 2번 차이: 감나무 열매 하나가 다름 (우측은 연노랑색으로 변함)
    const showBird = !isRight; // 3번 차이: 날아다니는 새 (오른쪽 없음)
    const showSmallJar = !isRight; // 4번 차이: 3번째 작은 장독대 항아리 (오른쪽 없음)

    return `
      <svg viewBox="0 0 800 480" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <!-- 1. 하늘과 풍경 배경 -->
        <rect width="800" height="480" fill="#e0f2fe"/>
        <circle cx="700" cy="70" r="40" fill="#fef08a" opacity="0.6"/> <!-- 따뜻한 은은한 해 -->
        
        <!-- 2. 먼 배경의 초록 산 (한옥을 포근히 감쌈) -->
        <path d="M-100,320 Q 150,150 400,280 T 900,220 L 900,480 L -100,480 Z" fill="#65a30d" opacity="0.75" />
        <path d="M-50,330 Q 300,200 600,300 T 950,290 L 950,480 L -50,480 Z" fill="#4d7c0f" />
        
        <!-- 3. 고요한 황금 들녘 (가을 논) -->
        <path d="M-10,380 Q 200,340 450,360 T 820,350 L 800,480 L -10,480 Z" fill="#eab308" />
        <path d="M-10,410 Q 250,390 500,400 T 810,390 L 800,480 L -10,480 Z" fill="#ca8a04" />
        
        <!-- 4. 마당 돌담길과 흙바닥 -->
        <polygon points="0,420 800,420 800,480 0,480" fill="#e7e5e4"/>
        <path d="M 0,440 C 150,420 300,460 500,430 T 800,450" stroke="#d6d3d1" stroke-width="24" fill="none" opacity="0.8"/> <!-- 자갈길 -->

        <!-- 5. 전통 기와집 (한옥) -->
        <!-- 기둥 기단석 -->
        <rect x="250" y="320" width="350" height="20" rx="4" fill="#a8a29e"/>
        <!-- 나무 기둥들 -->
        <rect x="270" y="240" width="16" height="80" fill="#78350f"/>
        <rect x="380" y="240" width="16" height="80" fill="#78350f"/>
        <rect x="490" y="240" width="16" height="80" fill="#78350f"/>
        <rect x="580" y="240" width="16" height="80" fill="#78350f"/>
        <!-- 전통 창호문 -->
        <rect x="296" y="250" width="74" height="70" fill="#fffdfa" stroke="#78350f" stroke-width="3"/>
        <line x1="333" y1="250" x2="333" y2="320" stroke="#78350f" stroke-width="2"/>
        <line x1="296" y1="285" x2="370" y2="285" stroke="#78350f" stroke-width="2"/>
        
        <rect x="406" y="250" width="74" height="70" fill="#fffdfa" stroke="#78350f" stroke-width="3"/>
        <line x1="443" y1="250" x2="443" y2="320" stroke="#78350f" stroke-width="2"/>
        <line x1="406" y1="285" x2="480" y2="285" stroke="#78350f" stroke-width="2"/>

        <rect x="516" y="250" width="54" height="70" fill="#dbd7d2" stroke="#57534e" stroke-width="3"/> <!-- 창고문 -->

        <!-- 기와 지붕 구조 -->
        <polygon points="220,240 630,240 590,190 260,190" fill="#4b5563"/>
        <path d="M 200,245 Q 425,160 650,245 L 610,180 Q 425,130 240,180 Z" fill="#1f2937"/>
        <circle cx="210" cy="242" r="10" fill="#4b5563"/>
        <circle cx="640" cy="242" r="10" fill="#4b5563"/>
        
        <!-- 굴뚝 -->
        <rect x="660" y="170" width="25" height="70" fill="#78716c"/>
        <rect x="655" y="165" width="35" height="10" fill="#44403c"/>

        <!-- 마당 평상(벤치) -->
        <rect x="180" y="360" width="160" height="30" rx="4" fill="#a16207"/>
        <rect x="200" y="390" width="15" height="25" fill="#78350f"/>
        <rect x="305" y="390" width="15" height="25" fill="#78350f"/>
        <!-- 평상 위 소박한 찻상 -->
        <rect x="230" y="352" width="40" height="10" fill="#78350f"/>
        <circle cx="240" cy="347" r="5" fill="#fffdfa"/>
        <circle cx="260" cy="347" r="5" fill="#fffdfa"/>
        
        <!-- 돌담벽 -->
        <rect x="585" y="290" width="220" height="130" fill="#a8a29e" rx="10"/>
        <path d="M 585,290 Q 700,280 810,290 L 810,310 Q 700,300 585,310 Z" fill="#44403c"/> <!-- 담장 기와 -->

        <!-- 감나무 (왼쪽 구석) -->
        <path d="M 120,420 Q 140,280 180,180" stroke="#78350f" stroke-width="16" fill="none" stroke-linecap="round"/>
        <path d="M 150,280 Q 80,240 60,200" stroke="#78350f" stroke-width="10" fill="none" stroke-linecap="round"/>
        <!-- 풍성한 감나무 잎 (구름형태) -->
        <circle cx="180" cy="160" r="70" fill="#15803d" opacity="0.9"/>
        <circle cx="110" cy="180" r="55" fill="#16a34a" opacity="0.95"/>
        <circle cx="130" cy="120" r="60" fill="#166534" opacity="0.9"/>
        <circle cx="210" cy="130" r="50" fill="#15803d" opacity="0.85"/>
        <!-- 주황색 가을 감알들 -->
        <circle cx="95" cy="180" r="9" fill="#f97316"/>
        <circle cx="120" cy="140" r="9" fill="#f97316"/>
        <circle cx="150" cy="175" r="9" fill="#f97316"/>
        <circle cx="180" cy="130" r="9" fill="#f97316"/>
        <circle cx="220" cy="150" r="9" fill="#f97316"/>
        
        <!-- [어르신 캐릭터 - 마당 평상 위에 오순도순 앉아있는 할머니, 할아버지] -->
        <!-- 할머니 (왼쪽) -->
        <path d="M 210,360 Q 210,300 230,295 T 250,360 Z" fill="#db2777"/> <!-- 한복 저고리/치마 -->
        <rect x="220" y="275" width="20" height="22" rx="10" fill="#fbcfe8"/> <!-- 얼굴 -->
        <circle cx="220" cy="270" r="7" fill="#e2e8f0"/> <!-- 비녀 꼽은 은발 머리 -->
        <line x1="228" y1="295" x2="238" y2="320" stroke="#fbcfe8" stroke-width="6" stroke-linecap="round"/> <!-- 바느질하는 손 -->

        <!-- 할아버지 (오른쪽) -->
        <path d="M 270,360 Q 280,290 300,290 T 310,360 Z" fill="#1e3a8a"/> <!-- 한복 포 -->
        <rect x="278" y="275" width="22" height="22" rx="10" fill="#fbcfe8"/> <!-- 얼굴 -->
        <path d="M 270,270 Q 290,250 310,270 L 290,275 Z" fill="#78350f"/> <!-- 정겨운 갓/모자 -->
        <line x1="290" y1="310" x2="285" y2="350" stroke="#78350f" stroke-width="5" stroke-linecap="round"/> <!-- 지팡이 쥔 손 -->

        <!-- ==================== [틀린 그림 요소들 감지용 그룹] ==================== -->

        <!-- [차이 0]: 물펌프 색깔 (초록 vs 빨강) -->
        <g class="diff-target" data-index="0" style="cursor:pointer">
          <!-- 투명 클릭 히트박스 영역 -->
          <rect x="520" y="280" width="80" height="120" fill="transparent" pointer-events="all" />
          <!-- 실제 물펌프 그래픽 -->
          <rect x="550" y="380" width="20" height="15" fill="#57534e"/> <!-- 물펌프 돌기단 -->
          <rect x="555" y="300" width="10" height="80" fill="${showPumpColor}"/> <!-- 기둥 -->
          <rect x="550" y="310" width="20" height="30" rx="3" fill="${showPumpColor}"/>
          <path d="M 565,305 Q 590,320 600,350" stroke="${showPumpColor}" stroke-width="8" stroke-linecap="round" fill="none"/> <!-- 물나오는 주둥이 -->
          <path d="M 555,315 L 525,360" stroke="#44403c" stroke-width="6" stroke-linecap="round"/> <!-- 수동 손잡이쇠 -->
          <circle cx="525" cy="360" r="5" fill="#78350f"/>
          <!-- 펌프 밑 고인 물 -->
          <ellipse cx="585" cy="390" rx="25" ry="8" fill="#a5f3fc" opacity="0.6"/>
        </g>

        <!-- [차이 1]: 굴뚝 연기 (있음 vs 없음) -->
        <g class="diff-target" data-index="1" style="cursor:pointer">
          <!-- 투명 클릭 히트박스 -->
          <circle cx="672" cy="115" r="45" fill="transparent" pointer-events="all"/>
          ${showSmoke ? `
            <path d="M 672,160 C 660,130 690,110 670,80" stroke="#f1f5f9" stroke-width="12" stroke-linecap="round" fill="none" opacity="0.8"/>
            <path d="M 677,150 C 685,130 660,110 680,85" stroke="#e2e8f0" stroke-width="8" stroke-linecap="round" fill="none" opacity="0.6"/>
          ` : `<!-- 연기 전혀 없음 -->`}
        </g>

        <!-- [차이 2]: 감나무 열매 색상 (오른쪽 그림은 1개 열매가 노랑색 꽃으로 변함) -->
        <g class="diff-target" data-index="2" style="cursor:pointer">
          <!-- 투명 클릭 히트박스 -->
          <circle cx="212" cy="170" r="30" fill="transparent" pointer-events="all"/>
          ${showFruit ? `
            <circle cx="212" cy="170" r="10" fill="#f97316"/> <!-- 원래 주황 감 -->
          ` : `
            <circle cx="212" cy="170" r="10" fill="#facc15"/> <!-- 다른 노란 감 -->
            <path d="M 212,160 L 212,170 M 207,165 L 217,165" stroke="#451a03" stroke-width="2"/>
          `}
        </g>

        <!-- [차이 3]: 하늘을 나는 새 (있음 vs 없음) -->
        <g class="diff-target" data-index="3" style="cursor:pointer">
          <!-- 투명 클릭 히트박스 -->
          <circle cx="350" cy="100" r="35" fill="transparent" pointer-events="all"/>
          ${showBird ? `
            <path d="M 330,105 Q 345,85 350,100 Q 355,85 370,105" stroke="#1e293b" stroke-width="4" stroke-linecap="round" fill="none"/>
            <path d="M 340,115 Q 350,105 355,115" stroke="#1e293b" stroke-width="2" stroke-linecap="round" fill="none"/>
          ` : `<!-- 새 없음 -->`}
        </g>

        <!-- [차이 4]: 장독대 작은 장독 (있음 vs 없음) -->
        <g class="diff-target" data-index="4" style="cursor:pointer">
          <!-- 투명 클릭 히트박스 -->
          <circle cx="465" cy="360" r="32" fill="transparent" pointer-events="all"/>
          <!-- 기본 고정 장독 1 (대형) -->
          <ellipse cx="420" cy="380" rx="20" ry="25" fill="#292524" />
          <ellipse cx="420" cy="355" rx="15" ry="5" fill="#44403c" />
          
          <!-- 기본 고정 장독 2 (중형) -->
          <ellipse cx="445" cy="390" rx="16" ry="20" fill="#44403c" />
          <ellipse cx="445" cy="370" rx="12" ry="4" fill="#1c1917" />

          <!-- 틀린 장독대 3 (소형 - 오른쪽 없음) -->
          ${showSmallJar ? `
            <ellipse cx="468" cy="365" rx="12" ry="15" fill="#292524" />
            <ellipse cx="468" cy="350" rx="9" ry="3" fill="#57534e" />
          ` : `<!-- 장독대 삭제됨 -->`}
        </g>
      </svg>
    `;
  },

  // [스테이지 2] 아늑한 할머니의 방
  getStage2(isRight) {
    const showClockTime = isRight; // 0번 차이: 시곗바늘 시각 (좌측 3시, 우측 6시)
    const showMoonShape = isRight; // 1번 차이: 창밖의 달 모양 (좌측 보름달, 우측 초승달)
    const showTeaSteam = !isRight; // 2번 차이: 찻잔의 뜨거운 김 (우측 없음)
    const showCatColor = isRight ? '#64748b' : '#f97316'; // 3번 차이: 고양이 색깔 (주황 vs 회색)
    const showCushionPattern = isRight; // 4번 차이: 방석 무늬 (좌측 국화꽃무늬, 우측 스트라이프줄무늬)

    return `
      <svg viewBox="0 0 800 480" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <!-- 1. 벽면과 장판 배경 -->
        <rect width="800" height="480" fill="#fef3c7"/> <!-- 은은한 한지 벽지 황토색 -->
        <rect x="0" y="320" width="800" height="160" fill="#b45309"/> <!-- 나무 바닥 장판 -->
        <!-- 장판선들 -->
        <line x1="0" y1="360" x2="800" y2="360" stroke="#78350f" stroke-width="2"/>
        <line x1="0" y1="410" x2="800" y2="410" stroke="#78350f" stroke-width="2"/>
        
        <!-- 2. 격자무늬 전통 창문 -->
        <rect x="360" y="40" width="240" height="200" fill="#fafaf9" stroke="#78350f" stroke-width="8"/>
        <!-- 밤하늘 풍경 (창밖) -->
        <rect x="370" y="50" width="220" height="180" fill="#1e1b4b"/> 
        <!-- 창밖의 잔잔한 별들 -->
        <circle cx="395" cy="75" r="2" fill="#ffffff" opacity="0.8"/>
        <circle cx="560" cy="90" r="1.5" fill="#ffffff" opacity="0.6"/>
        <circle cx="520" cy="70" r="2.5" fill="#ffffff" opacity="0.9"/>
        <circle cx="430" cy="110" r="2" fill="#ffffff" opacity="0.5"/>

        <!-- 창틀 격자 무늬 (유리창 앞에 전통 격자) -->
        <line x1="480" y1="50" x2="480" y2="230" stroke="#d97706" stroke-width="4" opacity="0.5"/>
        <line x1="370" y1="140" x2="590" y2="140" stroke="#d97706" stroke-width="4" opacity="0.5"/>
        <line x1="425" y1="50" x2="425" y2="230" stroke="#d97706" stroke-width="2" opacity="0.4"/>
        <line x1="535" y1="50" x2="535" y2="230" stroke="#d97706" stroke-width="2" opacity="0.4"/>

        <!-- 3. 벽걸이 수납장 및 도자기 -->
        <rect x="630" y="80" width="130" height="100" fill="#78350f" rx="3"/>
        <rect x="640" y="90" width="110" height="80" fill="#d97706"/>
        <!-- 백자 전통 호리병 도자기 -->
        <path d="M 695,110 Q 685,130 690,145 Q 680,160 695,165 Q 710,160 700,145 Q 705,130 695,110 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>

        <!-- 4. 방 한가운데 전통 나무 탁자 -->
        <polygon points="230,340 450,340 470,300 210,300" fill="#451a03"/> <!-- 상판 -->
        <rect x="220" y="340" width="15" height="40" fill="#292524"/> <!-- 다리들 -->
        <rect x="425" y="340" width="15" height="40" fill="#292524"/>
        <!-- 탁자 위 붉은 보자기와 전통 차 다도 세트 -->
        <polygon points="260,315 400,315 420,300 240,300" fill="#dc2626"/> <!-- 붉은 상보 -->
        <path d="M 270,300 Q 275,280 290,280 T 310,300 Z" fill="#0f766e"/> <!-- 청자 찻주전자 -->
        <rect x="290" y="275" width="10" height="5" fill="#d97706" rx="1"/> <!-- 주전자 뚜껑 -->

        <!-- ==================== [틀린 그림 요소들 감지용 그룹] ==================== -->

        <!-- [차이 0]: 벽걸이 나무 시계 (3시 vs 6시) -->
        <g class="diff-target" data-index="0" style="cursor:pointer">
          <!-- 투명 클릭 히트박스 -->
          <circle cx="170" cy="110" r="50" fill="transparent" pointer-events="all"/>
          <!-- 시계 외곽 나무프레임 -->
          <circle cx="170" cy="110" r="45" fill="#78350f" stroke="#451a03" stroke-width="4"/>
          <circle cx="170" cy="110" r="35" fill="#ffffff"/> <!-- clock face -->
          <!-- 시계 눈금 -->
          <line x1="170" y1="80" x2="170" y2="85" stroke="#000" stroke-width="2"/>
          <line x1="170" y1="140" x2="170" y2="135" stroke="#000" stroke-width="2"/>
          <line x1="140" y1="110" x2="145" y2="110" stroke="#000" stroke-width="2"/>
          <line x1="200" y1="110" x2="195" y2="110" stroke="#000" stroke-width="2"/>
          
          <!-- 시곗바늘 가변 렌더링 -->
          <circle cx="170" cy="110" r="4" fill="#000"/>
          ${showClockTime ? `
            <!-- 우측 그림: 6시 (시침 아래, 분침 위 일직선) -->
            <line x1="170" y1="110" x2="170" y2="132" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/> <!-- 시침 -->
            <line x1="170" y1="110" x2="170" y2="88" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>  <!-- 분침 -->
          ` : `
            <!-- 좌측 그림: 3시 (시침 오른쪽, 분침 위 직각) -->
            <line x1="170" y1="110" x2="190" y2="110" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/> <!-- 시침 -->
            <line x1="170" y1="110" x2="170" y2="88" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>  <!-- 분침 -->
          `}
        </g>

        <!-- [차이 1]: 창 밖의 달 모양 (보름달 vs 초승달) -->
        <g class="diff-target" data-index="1" style="cursor:pointer">
          <!-- 투명 클릭 히트박스 -->
          <circle cx="480" cy="140" r="42" fill="transparent" pointer-events="all"/>
          ${showMoonShape ? `
            <!-- 우측 그림: 노란 초승달 -->
            <path d="M 460,110 A 30,30 0 1,0 500,150 A 24,24 0 1,1 460,110 Z" fill="#fef08a"/>
          ` : `
            <!-- 좌측 그림: 환하게 빛나는 둥근 보름달 -->
            <circle cx="480" cy="140" r="28" fill="#fef08a"/>
            <circle cx="480" cy="140" r="35" fill="#fef08a" opacity="0.2"/>
          `}
        </g>

        <!-- [차이 2]: 찻잔과 모락모락 김 (있음 vs 없음) -->
        <g class="diff-target" data-index="2" style="cursor:pointer">
          <!-- 투명 클릭 히트박스 -->
          <circle cx="338" cy="300" r="35" fill="transparent" pointer-events="all"/>
          <!-- 고정 찻잔 몸통 -->
          <path d="M 323,295 L 353,295 Q 353,310 338,310 T 323,295 Z" fill="#0f766e" stroke="#115e59" stroke-width="2"/>
          <path d="M 353,298 Q 360,302 353,306" stroke="#0f766e" stroke-width="2" fill="none"/> <!-- 잔 손잡이 -->
          <!-- 뜨거운 김 모락모락 -->
          ${showTeaSteam ? `
            <path d="M 333,288 Q 328,278 333,268 T 328,252" stroke="#94a3b8" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.7"/>
            <path d="M 341,288 Q 346,280 341,272 T 346,258" stroke="#cbd5e1" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.6"/>
          ` : `<!-- 김 안올라옴 -->`}
        </g>

        <!-- [차이 3]: 꿀잠 자는 귀여운 고양이 (주황 삼색 vs 회색 태비) -->
        <g class="diff-target" data-index="3" style="cursor:pointer">
          <!-- 투명 클릭 히트박스 -->
          <circle cx="670" cy="375" r="45" fill="transparent" pointer-events="all"/>
          <!-- 고양이 둥근 침대 바구니 -->
          <ellipse cx="670" cy="390" rx="40" ry="18" fill="#a16207" stroke="#78350f" stroke-width="3"/>
          <!-- 웅크려 꿀잠 자는 고양이 몸통 -->
          <circle cx="670" cy="375" r="22" fill="${showCatColor}"/>
          <circle cx="686" cy="368" r="14" fill="${showCatColor}"/> <!-- 고양이 머리 -->
          <!-- 쫑긋 귀 -->
          <polygon points="680,356 688,346 688,358" fill="${showCatColor}"/>
          <polygon points="692,358 698,348 696,360" fill="${showCatColor}"/>
          <!-- 지긋이 감은 눈 -->
          <path d="M 684,369 Q 687,372 690,369" stroke="#1e293b" stroke-width="2" fill="none" stroke-linecap="round"/>
          <!-- 말려있는 꼬리 -->
          <path d="M 650,378 Q 640,365 652,360" stroke="${showCatColor}" stroke-width="8" stroke-linecap="round" fill="none"/>
        </g>

        <!-- [차이 4]: 전통 방석 문양 (전통 꽃무늬 vs 가로 줄무늬) -->
        <g class="diff-target" data-index="4" style="cursor:pointer">
          <!-- 투명 클릭 히트박스 -->
          <ellipse cx="480" cy="390" rx="65" ry="25" fill="transparent" pointer-events="all"/>
          <!-- 방석 기본 몸통 -->
          <ellipse cx="480" cy="390" rx="60" ry="20" fill="#db2777" stroke="#9d174d" stroke-width="4"/>
          <!-- 가변 무늬 렌더링 -->
          ${showCushionPattern ? `
            <!-- 우측 그림: 가로 줄무늬 문양 -->
            <ellipse cx="480" cy="390" rx="50" ry="12" fill="none" stroke="#fbcfe8" stroke-width="4" stroke-dasharray="8 8"/>
            <line x1="424" y1="390" x2="536" y2="390" stroke="#fbcfe8" stroke-width="3"/>
          ` : `
            <!-- 좌측 그림: 화사한 노란 꽃 모양 자수 무늬 -->
            <circle cx="480" cy="390" r="7" fill="#facc15"/>
            <circle cx="468" cy="390" r="5" fill="#ffffff" opacity="0.9"/>
            <circle cx="492" cy="390" r="5" fill="#ffffff" opacity="0.9"/>
            <circle cx="480" cy="382" r="5" fill="#ffffff" opacity="0.9"/>
            <circle cx="480" cy="398" r="5" fill="#ffffff" opacity="0.9"/>
          `}
        </g>
      </svg>
    `;
  },

  // [스테이지 3] 행복 가득 꽃 피는 정원
  getStage3(isRight) {
    const showSunExpression = isRight; // 0번 차이: 해님 표정 (기본 웃음 vs 썬글라스)
    const showSunflowerHeight = isRight; // 1번 차이: 해바라기 키 (좌측 큼, 우측 꺾이거나 작음)
    const showButterflyColor = isRight ? '#8b5cf6' : '#ec4899'; // 2번 차이: 나비 색깔 (핑크색 vs 보라색)
    const showHatStyle = isRight; // 3번 차이: 벤치 위 모자 (밀짚모자 vs 빨간 썬캡)
    const showWaterCanColor = isRight ? '#16a34a' : '#2563eb'; // 4번 차이: 정원용 물뿌리개 색 (파란색 vs 초록색)

    return `
      <svg viewBox="0 0 800 480" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <!-- 1. 정원 풍경 배경 -->
        <rect width="800" height="480" fill="#fef08a" opacity="0.2"/> <!-- 따뜻한 노을빛 하늘 -->
        <rect width="800" height="480" fill="#e0f2fe" opacity="0.6"/> <!-- 화창한 연하늘 스킨 합성 -->
        
        <!-- 푸르른 잔디 마당 -->
        <path d="M-10,340 Q 250,280 500,320 T 810,300 L 800,480 L-10,480 Z" fill="#4ade80" />
        <path d="M-10,380 Q 300,350 600,370 T 810,350 L 800,480 L-10,480 Z" fill="#22c55e" />

        <!-- 2. 뒤뜰 울타리와 이쁜 관목 덤불 -->
        <!-- 푸른 수풀 덤불들 -->
        <circle cx="80" cy="280" r="50" fill="#15803d"/>
        <circle cx="130" cy="290" r="45" fill="#166534"/>
        <circle cx="230" cy="300" r="40" fill="#15803d"/>
        <circle cx="620" cy="270" r="60" fill="#16a34a"/>
        <circle cx="690" cy="260" r="50" fill="#15803d"/>

        <!-- 새하얀 정원 울타리 (Picket Fence) -->
        <path d="M 180,310 L 180,270 L 190,260 L 200,270 L 200,310 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <path d="M 220,315 L 220,275 L 230,265 L 240,275 L 240,315 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <path d="M 260,320 L 260,280 L 270,270 L 280,280 L 280,320 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <path d="M 300,320 L 300,280 L 310,270 L 320,280 L 320,320 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <path d="M 340,320 L 340,280 L 350,270 L 360,280 L 360,320 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
        <line x1="160" y1="285" x2="380" y2="285" stroke="#f1f5f9" stroke-width="8" stroke-linecap="round"/>
        <line x1="160" y1="305" x2="380" y2="305" stroke="#f1f5f9" stroke-width="8" stroke-linecap="round"/>

        <!-- 3. 고풍스러운 큰 그늘 정원수 나무 (우측) -->
        <path d="M 700,360 Q 660,220 630,120" stroke="#78350f" stroke-width="24" fill="none" stroke-linecap="round"/>
        <path d="M 650,190 Q 560,170 520,130" stroke="#78350f" stroke-width="12" fill="none" stroke-linecap="round"/>
        <circle cx="610" cy="100" r="80" fill="#166534" opacity="0.9"/>
        <circle cx="530" cy="110" r="60" fill="#15803d" opacity="0.95"/>
        <circle cx="640" cy="70" r="70" fill="#14532d" opacity="0.9"/>

        <!-- 4. 정원 나무 벤치 -->
        <rect x="420" y="330" width="170" height="15" fill="#a16207" rx="3"/> <!-- 벤치 등받이 -->
        <rect x="400" y="360" width="210" height="18" fill="#78350f" rx="3"/> <!-- 앉는 곳 -->
        <rect x="410" y="340" width="10" height="40" fill="#451a03"/> <!-- 다리 기둥 지지대 -->
        <rect x="590" y="340" width="10" height="40" fill="#451a03"/>
        <rect x="410" y="378" width="12" height="30" fill="#292524"/> <!-- 발 -->
        <rect x="588" y="378" width="12" height="30" fill="#292524"/>

        <!-- 정원 꽃밭들의 알록달록 꽃송이들 -->
        <!-- 빨간 튤립들 -->
        <path d="M 210,370 L 210,350" stroke="#16a34a" stroke-width="3"/>
        <circle cx="210" cy="347" r="7" fill="#dc2626"/>
        <path d="M 230,380 L 230,355" stroke="#16a34a" stroke-width="3"/>
        <circle cx="230" cy="352" r="7" fill="#dc2626"/>
        <!-- 분홍 코스모스들 -->
        <path d="M 450,420 L 450,395" stroke="#16a34a" stroke-width="3"/>
        <circle cx="450" cy="392" r="8" fill="#f472b6"/>
        <circle cx="450" cy="392" r="3" fill="#facc15"/>
        
        <path d="M 560,425 L 560,400" stroke="#16a34a" stroke-width="3"/>
        <circle cx="560" cy="397" r="8" fill="#f472b6"/>
        <circle cx="560" cy="397" r="3" fill="#facc15"/>

        <!-- ==================== [틀린 그림 요소들 감지용 그룹] ==================== -->

        <!-- [차이 0]: 구름 뒤 미소 짓는 해님 (웃는 해 vs 선글라스 해) -->
        <g class="diff-target" data-index="0" style="cursor:pointer">
          <!-- 투명 클릭 히트박스 -->
          <circle cx="700" cy="90" r="50" fill="transparent" pointer-events="all"/>
          <!-- 이글거리는 햇살들 -->
          <path d="M 700,30 L 700,150 M 640,90 L 760,90 M 655,45 L 745,135 M 655,135 L 745,45" stroke="#ea580c" stroke-width="4" stroke-dasharray="10 10"/>
          <circle cx="700" cy="90" r="35" fill="#f97316"/>
          <circle cx="700" cy="90" r="30" fill="#facc15"/>
          <!-- 표정 변화 -->
          ${showSunExpression ? `
            <!-- 우측 그림: 선글라스를 낀 힙한 해님 -->
            <polygon points="685,82 700,82 697,92 688,92" fill="#1e293b"/> <!-- 선글라스 알1 -->
            <polygon points="703,82 718,82 715,92 706,92" fill="#1e293b"/> <!-- 선글라스 알2 -->
            <line x1="698" y1="84" x2="705" y2="84" stroke="#1e293b" stroke-width="2"/> <!-- 안경 다리 연결 -->
            <path d="M 693,103 Q 700,112 707,103" stroke="#b91c1c" stroke-width="3" fill="none" stroke-linecap="round"/> <!-- 싱긋 입 -->
          ` : `
            <!-- 좌측 그림: 정겨운 미소를 짓는 해님 -->
            <circle cx="692" cy="85" r="3" fill="#1e293b"/> <!-- 왼쪽 눈 -->
            <circle cx="708" cy="85" r="3" fill="#1e293b"/> <!-- 오른쪽 눈 -->
            <path d="M 690,98 Q 700,112 710,98" stroke="#1e293b" stroke-width="3.5" fill="none" stroke-linecap="round"/> <!-- 크게 웃는 입 -->
            <ellipse cx="685" cy="93" rx="4" ry="2.5" fill="#f43f5e" opacity="0.6"/> <!-- 볼터치 -->
            <ellipse cx="715" cy="93" rx="4" ry="2.5" fill="#f43f5e" opacity="0.6"/>
          `}
        </g>

        <!-- [차이 1]: 자라난 해바라기 키 (좌측 아주 높음 vs 우측 꼬마 해바라기) -->
        <g class="diff-target" data-index="1" style="cursor:pointer">
          <!-- 투명 클릭 히트박스 -->
          <rect x="110" y="160" width="60" height="200" fill="transparent" pointer-events="all"/>
          ${showSunflowerHeight ? `
            <!-- 우측 그림: 작고 귀여운 꼬마 해바라기 (줄기가 훨씬 낮음) -->
            <path d="M 140,340 C 135,300 145,280 140,245" stroke="#16a34a" stroke-width="6" fill="none" stroke-linecap="round"/>
            <path d="M 140,285 Q 120,280 125,270" stroke="#16a34a" stroke-width="4" fill="none" stroke-linecap="round"/> <!-- 잎새 -->
            
            <!-- 해바라기 꽃 머리 -->
            <circle cx="140" cy="240" r="16" fill="#f59e0b"/>
            <!-- 잎사귀들 둥글게 배치 -->
            <circle cx="140" cy="222" r="6" fill="#facc15"/><circle cx="140" cy="258" r="6" fill="#facc15"/>
            <circle cx="122" cy="240" r="6" fill="#facc15"/><circle cx="158" cy="240" r="6" fill="#facc15"/>
            <circle cx="127" cy="227" r="6" fill="#facc15"/><circle cx="153" cy="253" r="6" fill="#facc15"/>
            <circle cx="153" cy="227" r="6" fill="#facc15"/><circle cx="127" cy="253" r="6" fill="#facc15"/>
            <!-- 씨앗 갈색 중심원 -->
            <circle cx="140" cy="240" r="10" fill="#78350f"/>
          ` : `
            <!-- 좌측 그림: 쑤욱 솟은 키다리 멋진 해바라기 -->
            <path d="M 140,340 C 130,260 150,210 140,175" stroke="#16a34a" stroke-width="8" fill="none" stroke-linecap="round"/>
            <path d="M 140,250 Q 115,240 120,230" stroke="#16a34a" stroke-width="5" fill="none" stroke-linecap="round"/>
            <path d="M 140,210 Q 165,200 160,190" stroke="#16a34a" stroke-width="5" fill="none" stroke-linecap="round"/>
            
            <!-- 해바라기 꽃 머리 -->
            <circle cx="140" cy="170" r="22" fill="#f59e0b"/>
            <circle cx="140" cy="146" r="8" fill="#facc15"/><circle cx="140" cy="194" r="8" fill="#facc15"/>
            <circle cx="116" cy="170" r="8" fill="#facc15"/><circle cx="164" cy="170" r="8" fill="#facc15"/>
            <circle cx="123" cy="153" r="8" fill="#facc15"/><circle cx="157" cy="187" r="8" fill="#facc15"/>
            <circle cx="157" cy="153" r="8" fill="#facc15"/><circle cx="123" cy="187" r="8" fill="#facc15"/>
            <!-- 씨앗 갈색 중심원 -->
            <circle cx="140" cy="170" r="14" fill="#78350f"/>
          `}
        </g>

        <!-- [차이 2]: 날아다니는 나비 색상 (분홍 나비 vs 하늘색 보라나비) -->
        <g class="diff-target" data-index="2" style="cursor:pointer">
          <!-- 투명 클릭 히트박스 -->
          <circle cx="330" cy="200" r="35" fill="transparent" pointer-events="all"/>
          <!-- 나비 몸통 더듬이 -->
          <line x1="330" y1="210" x2="330" y2="190" stroke="#1c1917" stroke-width="3" stroke-linecap="round"/>
          <line x1="330" y1="190" x2="322" y2="180" stroke="#1c1917" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="330" y1="190" x2="338" y2="180" stroke="#1c1917" stroke-width="1.5" stroke-linecap="round"/>
          <!-- 나비 날개 가변 렌더링 -->
          <!-- 왼쪽 날개들 -->
          <ellipse cx="316" cy="194" rx="14" ry="9" fill="${showButterflyColor}" transform="rotate(-30 316 194)"/>
          <ellipse cx="320" cy="204" rx="10" ry="7" fill="${showButterflyColor}" transform="rotate(30 320 204)"/>
          <!-- 오른쪽 날개들 -->
          <ellipse cx="344" cy="194" rx="14" ry="9" fill="${showButterflyColor}" transform="rotate(30 344 194)"/>
          <ellipse cx="340" cy="204" rx="10" ry="7" fill="${showButterflyColor}" transform="rotate(-30 340 204)"/>
          <!-- 날개 무늬 -->
          <circle cx="314" cy="194" r="3" fill="#ffffff" opacity="0.8"/>
          <circle cx="346" cy="194" r="3" fill="#ffffff" opacity="0.8"/>
        </g>

        <!-- [차이 3]: 벤치 위 놓인 모자 (클래식 밀짚모자 vs 예쁜 빨간모자) -->
        <g class="diff-target" data-index="3" style="cursor:pointer">
          <!-- 투명 클릭 히트박스 -->
          <rect x="470" y="295" width="70" height="60" fill="transparent" pointer-events="all"/>
          ${showHatStyle ? `
            <!-- 우측 그림: 세련된 빨간 운동 썬캡 모자 -->
            <path d="M 485,325 Q 505,302 525,325" stroke="#b91c1c" stroke-width="12" stroke-linecap="round" fill="none"/>
            <path d="M 480,330 Q 510,324 532,332" stroke="#ef4444" stroke-width="4" stroke-linecap="round" fill="none"/>
          ` : `
            <!-- 좌측 그림: 아기자기한 여름 밀짚모자 (짚색) -->
            <ellipse cx="505" cy="330" rx="25" ry="9" fill="#f59e0b" stroke="#d97706" stroke-width="2"/> <!-- 모자 챙 -->
            <path d="M 492,326 C 490,312 520,312 518,326 Z" fill="#d97706"/> <!-- 모자 볼록이 -->
            <rect x="494" y="323" width="22" height="3" fill="#dc2626"/> <!-- 묶은 빨간 끈 장식 -->
          `}
        </g>

        <!-- [차이 4]: 정원용 물뿌리개 색상 (파랑 vs 초록) -->
        <g class="diff-target" data-index="4" style="cursor:pointer">
          <!-- 투명 클릭 히트박스 -->
          <rect x="290" y="350" width="100" height="75" fill="transparent" pointer-events="all"/>
          <!-- 물뿌리개 몸통 손잡이 -->
          <circle cx="330" cy="385" r="22" fill="none" stroke="${showWaterCanColor}" stroke-width="6"/> <!-- 뒷 손잡이 -->
          <rect x="330" y="365" width="35" height="28" rx="4" fill="${showWaterCanColor}"/> <!-- 본체 -->
          <path d="M 365,385 L 390,373" stroke="${showWaterCanColor}" stroke-width="5" stroke-linecap="round"/> <!-- 앞 주둥이 -->
          <polygon points="388,367 395,370 392,378" fill="#d1d5db"/> <!-- 물 뿜는 샤워헤드 -->
          
          <circle cx="347" cy="378" r="4" fill="#ffffff" opacity="0.8"/> <!-- 예쁜 하이라이트 문양 -->
        </g>
      </svg>
    `;
  }
};

// ==================== [4] 스크린 네비게이션 및 UI 매니저 ====================
const uiManager = {
  screens: {
    home: document.getElementById('home-screen'),
    mode: document.getElementById('mode-screen'),
    game: document.getElementById('game-screen')
  },

  modals: {
    guide: document.getElementById('guide-modal'),
    clear: document.getElementById('clear-modal'),
    gameover: document.getElementById('gameover-modal'),
    complete: document.getElementById('complete-modal')
  },

  // 특정 스크린을 띄우는 함수
  switchScreen(screenName) {
    Object.keys(this.screens).forEach(key => {
      if (key === screenName) {
        this.screens[key].classList.add('active');
      } else {
        this.screens[key].classList.remove('active');
      }
    });
    gameState.currentScreen = screenName;
  },

  // 모달을 토글하는 함수
  showModal(modalName, show = true) {
    if (show) {
      this.modals[modalName].classList.add('active');
    } else {
      this.modals[modalName].classList.remove('active');
    }
  },

  // 꽃 심볼 점수판 새로고침
  updateScoreBoard() {
    for (let i = 1; i <= 5; i++) {
      const flower = document.getElementById(`flower-${i}`);
      if (i <= gameState.foundIndices.length) {
        flower.classList.add('active');
      } else {
        flower.classList.remove('active');
      }
    }
  },

  // 격려 전광판 메시지 출력
  showCheerMessage(type) {
    const list = CHEER_MESSAGES[type];
    const randomIndex = Math.floor(Math.random() * list.length);
    const messageEl = document.getElementById('cheer-message');
    
    messageEl.style.opacity = 0;
    setTimeout(() => {
      messageEl.textContent = list[randomIndex];
      messageEl.style.opacity = 1;
    }, 200);
  },

  // 힌트 남은 개수 표시 갱신
  updateHintButton() {
    const hintBtn = document.getElementById('hint-btn');
    const hintRemainEl = document.getElementById('hint-remain');
    
    hintRemainEl.textContent = gameState.hintsRemaining;
    if (gameState.hintsRemaining <= 0) {
      hintBtn.disabled = true;
    } else {
      hintBtn.disabled = false;
    }
  }
};

// ==================== [5] 핵심 게임 로직 매니저 ====================
const gameManager = {
  // 게임 초기 실행 바인딩
  init() {
    this.bindEvents();
  },

  bindEvents() {
    // [1] 홈 화면 버튼들
    document.getElementById('start-game-btn').addEventListener('click', () => {
      soundEngine.init();
      uiManager.switchScreen('mode');
    });

    document.getElementById('how-to-btn').addEventListener('click', () => {
      soundEngine.init();
      uiManager.showModal('guide', true);
    });

    document.getElementById('guide-close-btn').addEventListener('click', () => {
      uiManager.showModal('guide', false);
    });

    // [2] 모드 선택 화면
    document.getElementById('mode-healing').addEventListener('click', () => {
      this.startGame('healing');
    });

    document.getElementById('mode-normal').addEventListener('click', () => {
      this.startGame('normal');
    });

    document.getElementById('mode-back-btn').addEventListener('click', () => {
      uiManager.switchScreen('home');
    });

    // [3] 게임 화면 컨트롤 버튼들
    document.getElementById('exit-btn').addEventListener('click', () => {
      this.stopTimer();
      uiManager.switchScreen('home');
    });

    document.getElementById('sound-btn').addEventListener('click', (e) => {
      gameState.soundEnabled = !gameState.soundEnabled;
      const soundBtn = e.currentTarget;
      if (gameState.soundEnabled) {
        soundBtn.textContent = '🔊';
        soundBtn.classList.add('active');
      } else {
        soundBtn.textContent = '🔇';
        soundBtn.classList.remove('active');
      }
    });

    document.getElementById('hint-btn').addEventListener('click', () => {
      this.useHint();
    });

    // [4] 결과 모달 이벤트들
    document.getElementById('next-stage-btn').addEventListener('click', () => {
      uiManager.showModal('clear', false);
      this.loadStage(gameState.currentStage + 1);
    });

    document.getElementById('retry-btn').addEventListener('click', () => {
      uiManager.showModal('gameover', false);
      this.startGame(gameState.mode); // 해당 모드로 재시작
    });

    document.getElementById('over-home-btn').addEventListener('click', () => {
      uiManager.showModal('gameover', false);
      uiManager.switchScreen('home');
    });

    document.getElementById('complete-home-btn').addEventListener('click', () => {
      uiManager.showModal('complete', false);
      uiManager.switchScreen('home');
    });
  },

  // 게임 시작 (모드 결정 후)
  startGame(mode) {
    gameState.mode = mode;
    gameState.hintsRemaining = 3;
    uiManager.updateHintButton();
    uiManager.switchScreen('game');
    this.loadStage(0); // 1단계(0번 인덱스)부터 시작
  },

  // 스테이지 로딩 및 SVG 렌더링 주입
  loadStage(stageIndex) {
    if (stageIndex >= STAGE_CONFIGS.length) {
      // 모든 단계 완전 클리어! 최종 만점 축하
      this.stopTimer();
      soundEngine.playAllComplete();
      uiManager.showModal('complete', true);
      return;
    }

    gameState.currentStage = stageIndex;
    gameState.foundIndices = [];
    
    // 점수판 및 격려판 세팅
    uiManager.updateScoreBoard();
    uiManager.showCheerMessage('start');
    
    // 헤더 타이틀 반영
    document.getElementById('stage-title').textContent = STAGE_CONFIGS[stageIndex].title;
    
    // 이미지 뷰포트에 SVG 주입
    const leftWrapper = document.getElementById('left-wrapper');
    const rightWrapper = document.getElementById('right-wrapper');

    // SVG 컨텐츠 세팅
    let leftSVG = '';
    let rightSVG = '';

    if (stageIndex === 0) {
      leftSVG = svgRenderer.getStage1(false);
      rightSVG = svgRenderer.getStage1(true);
    } else if (stageIndex === 1) {
      leftSVG = svgRenderer.getStage2(false);
      rightSVG = svgRenderer.getStage2(true);
    } else if (stageIndex === 2) {
      leftSVG = svgRenderer.getStage3(false);
      rightSVG = svgRenderer.getStage3(true);
    }

    // 주입 (기존 오버레이 보존)
    leftWrapper.innerHTML = leftSVG + '<div class="click-overlay" id="left-overlay"></div>';
    rightWrapper.innerHTML = rightSVG + '<div class="click-overlay" id="right-overlay"></div>';

    // 클릭 인터랙션 리스너 재장착
    this.attachPlayListeners();

    // 타이머 셋업
    this.setupTimer();
  },

  // 타이머 셋업 및 렌더링
  setupTimer() {
    this.stopTimer();
    const timerDisplay = document.getElementById('timer-display');
    const timerValue = document.getElementById('timer-value');

    if (gameState.mode === 'healing') {
      // 힐링 모드일 땐 시간 무제한 처리
      timerDisplay.classList.remove('warning');
      timerValue.textContent = "시간 무제한 🌸";
      timerDisplay.style.minWidth = "180px";
    } else {
      // 일반 모드 (90초 제한)
      gameState.timeLeft = 90;
      timerDisplay.style.minWidth = "140px";
      this.updateTimerDisplay();

      gameState.timerId = setInterval(() => {
        gameState.timeLeft--;
        this.updateTimerDisplay();

        if (gameState.timeLeft <= 0) {
          this.stopTimer();
          soundEngine.playWrong();
          uiManager.showModal('gameover', true);
        }
      }, 1000);
    }
  },

  updateTimerDisplay() {
    const timerDisplay = document.getElementById('timer-display');
    const timerValue = document.getElementById('timer-value');
    
    const minutes = Math.floor(gameState.timeLeft / 60);
    const seconds = gameState.timeLeft % 60;
    
    timerValue.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    if (gameState.timeLeft <= 15) {
      timerDisplay.classList.add('warning');
    } else {
      timerDisplay.classList.remove('warning');
    }
  },

  stopTimer() {
    if (gameState.timerId) {
      clearInterval(gameState.timerId);
      gameState.timerId = null;
    }
  },

  // 좌/우 플레이보드 클릭 이벤트 위임
  attachPlayListeners() {
    const leftWrapper = document.getElementById('left-wrapper');
    const rightWrapper = document.getElementById('right-wrapper');

    const handleWrapperClick = (e, isRightSide) => {
      if (gameState.isProcessingClick) return; // 중복 터치 차단
      
      // 클릭 대상 파악
      const diffTarget = e.target.closest('.diff-target');
      
      if (diffTarget) {
        // 틀린 부분 클릭 성공!
        const index = parseInt(diffTarget.getAttribute('data-index'));
        this.foundDifference(index, e, isRightSide);
      } else {
        // 빗나간 오클릭 (감점 또는 오답 안내)
        this.handleWrongClick(e, isRightSide);
      }
    };

    leftWrapper.addEventListener('click', (e) => handleWrapperClick(e, false));
    rightWrapper.addEventListener('click', (e) => handleWrapperClick(e, true));
  },

  // [핵심 정답 인터랙션] 틀린 부분 검출 성공 시
  foundDifference(index, e, isRightSide) {
    // 1. 이미 발견된 차이인 경우 중복 처리 방지
    if (gameState.foundIndices.includes(index)) return;

    gameState.isProcessingClick = true;
    setTimeout(() => gameState.isProcessingClick = false, 150);

    // 2. 상태 갱신
    gameState.foundIndices.push(index);
    uiManager.updateScoreBoard();
    uiManager.showCheerMessage('correct');
    soundEngine.playCorrect();

    // 3. 양쪽 그림 모두에 아름다운 정답 서클 그리기
    const config = STAGE_CONFIGS[gameState.currentStage].diffs.find(d => d.index === index);
    if (config) {
      this.drawMarker(config.cx, config.cy, true, false); // 왼쪽 마커
      this.drawMarker(config.cx, config.cy, true, true);  // 오른쪽 마커
    }

    // 4. 스테이지 클리어 판단 (총 5개 검출 성공)
    if (gameState.foundIndices.length === 5) {
      this.stopTimer();
      setTimeout(() => {
        soundEngine.playClear();
        // 스테이지 완료 피드백
        const clearTitle = document.getElementById('clear-title');
        const clearText = document.getElementById('clear-text');
        
        if (gameState.currentStage === STAGE_CONFIGS.length - 1) {
          clearTitle.textContent = "마지막 단계 완료! 🏆";
          clearText.innerHTML = "와! 3단계를 모두 성공하셨습니다.<br>뇌 세포가 활짝 열려 너무나 젊어지셨어요!";
        } else {
          clearTitle.textContent = `${gameState.currentStage + 1}단계 성공! 🌟`;
          clearText.innerHTML = "정말 훌륭하십니다! 찾은 보람이 있으시지요?<br>기운을 몰아 다음 단계도 힘차게 도전해보세요!";
        }
        
        uiManager.showModal('clear', true);
      }, 700);
    }
  },

  // [오답 처리 인터랙션]
  handleWrongClick(e, isRightSide) {
    // 이미 맞춘 마커 영역을 클릭한 경우는 예외 처리
    if (e.target.closest('.marker-circle')) return;

    gameState.isProcessingClick = true;
    setTimeout(() => gameState.isProcessingClick = false, 200);

    soundEngine.playWrong();
    uiManager.showCheerMessage('wrong');

    // 1. 일반 시간제한 모드일 경우 감점 페널티 (-5초)
    if (gameState.mode === 'normal') {
      gameState.timeLeft = Math.max(0, gameState.timeLeft - 5);
      this.updateTimerDisplay();
      
      // 즉각적인 타이머 흔들림 경고 효과
      const timerDisplay = document.getElementById('timer-display');
      timerDisplay.classList.add('warning');
      setTimeout(() => {
        if (gameState.timeLeft > 15) {
          timerDisplay.classList.remove('warning');
        }
      }, 500);
    }

    // 2. 오클릭 자리에 빨간 X 마커 렌더링 (1초 후 사라짐)
    const wrapper = isRightSide ? document.getElementById('right-wrapper') : document.getElementById('left-wrapper');
    const rect = wrapper.getBoundingClientRect();
    
    // 클릭 좌표의 백분율 산출 (반응형 대응)
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    const pctX = (clickX / rect.width) * 800;  // 800 기준 보정
    const pctY = (clickY / rect.height) * 480; // 480 기준 보정

    this.drawMarker(pctX, pctY, false, isRightSide, true);
  },

  // 화면 위에 정/오답 서클을 백분율 비율로 반응형 렌더링
  drawMarker(cx, cy, isCorrect, isRightSide, isTemp = false) {
    const overlayId = isRightSide ? 'right-overlay' : 'left-overlay';
    const overlay = document.getElementById(overlayId);

    const marker = document.createElement('div');
    marker.className = `marker-circle ${isCorrect ? 'correct' : 'wrong'}`;
    marker.textContent = isCorrect ? '✔️' : '❌';

    // 백분율 좌표 지정 (800x480 화면 기준 매핑)
    const leftPct = (cx / 800) * 100;
    const topPct = (cy / 480) * 100;

    marker.style.left = `${leftPct}%`;
    marker.style.top = `${topPct}%`;

    overlay.appendChild(marker);

    // 오답용 X 마커는 일정 시간 경과 후 자동 페이드아웃 처리
    if (isTemp) {
      setTimeout(() => {
        marker.style.transition = 'opacity 0.4s ease';
        marker.style.opacity = 0;
        setTimeout(() => marker.remove(), 400);
      }, 600);
    }
  },

  // 힌트 요정 소환 (남은 차이점 중 하나 노란빛 점등)
  useHint() {
    if (gameState.hintsRemaining <= 0) return;

    // 아직 찾지 못한 인덱스들을 추출
    const remainingIndices = [];
    for (let i = 0; i < 5; i++) {
      if (!gameState.foundIndices.includes(i)) {
        remainingIndices.push(i);
      }
    }

    if (remainingIndices.length === 0) return;

    // 무작위로 하나 결정
    const randomIdx = remainingIndices[Math.floor(Math.random() * remainingIndices.length)];
    const config = STAGE_CONFIGS[gameState.currentStage].diffs.find(d => d.index === randomIdx);

    if (config) {
      gameState.hintsRemaining--;
      uiManager.updateHintButton();
      uiManager.showCheerMessage('hint');

      // 양쪽 보드에 힌트 깜빡이 서클 생성
      this.drawHintHighlight(config.cx, config.cy, false);
      this.drawHintHighlight(config.cx, config.cy, true);
    }
  },

  // 힌트 링을 띄우고 3.5초 후 자동 수거
  drawHintHighlight(cx, cy, isRightSide) {
    const overlayId = isRightSide ? 'right-overlay' : 'left-overlay';
    const overlay = document.getElementById(overlayId);

    const hintRing = document.createElement('div');
    hintRing.className = 'hint-highlight';

    const leftPct = (cx / 800) * 100;
    const topPct = (cy / 480) * 100;

    hintRing.style.left = `${leftPct}%`;
    hintRing.style.top = `${topPct}%`;

    overlay.appendChild(hintRing);

    // 3.5초 노출 후 부드러운 수거
    setTimeout(() => {
      hintRing.style.transition = 'opacity 0.5s ease';
      hintRing.style.opacity = 0;
      setTimeout(() => hintRing.remove(), 500);
    }, 3500);
  }
};

// 페이지 로드 즉시 초기화 실행
window.addEventListener('DOMContentLoaded', () => {
  gameManager.init();
});
