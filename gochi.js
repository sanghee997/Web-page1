// 캐릭터 진화 단계
const evolutions = [
    { level: 1, char: '🥚', name: '알짱이' },
    { level: 3, char: '🐣', name: '병아리' },
    { level: 5, char: '🐥', name: '꼬꼬' },
    { level: 7, char: '🐓', name: '닭돌이' },
    { level: 10, char: '🦅', name: '독수리' },
    { level: 15, char: '🦚', name: '공작새' },
    { level: 20, char: '🦉', name: '현자 부엉이' },
    { level: 25, char: '🐉', name: '드래곤' }
];

// 게임 상태
let gameState = {
    level: 1,
    exp: 0,
    expToNext: 100,
    hunger: 100,
    food: 0,
    todayPomodoros: 0,
    totalTime: 0,
    streak: 0,
    lastDate: new Date().toDateString(),
    evolutionHistory: [{ level: 1, char: '🥚', name: '알짱이', date: new Date().toLocaleDateString('ko-KR') }]
};

// 타이머 상태
let timerState = {
    minutes: 25,
    seconds: 0,
    isRunning: false,
    interval: null,
    mode: 25
};

// DOM 요소
const elements = {
    character: document.getElementById('character'),
    characterName: document.getElementById('characterName'),
    level: document.getElementById('level'),
    hungerBar: document.getElementById('hungerBar'),
    hungerValue: document.getElementById('hungerValue'),
    expBar: document.getElementById('expBar'),
    expValue: document.getElementById('expValue'),
    moodDisplay: document.getElementById('moodDisplay'),
    timerDisplay: document.getElementById('timerDisplay'),
    startBtn: document.getElementById('startBtn'),
    pauseBtn: document.getElementById('pauseBtn'),
    resetBtn: document.getElementById('resetBtn'),
    todayPomodoros: document.getElementById('todayPomodoros'),
    totalTime: document.getElementById('totalTime'),
    streak: document.getElementById('streak'),
    feedBtn: document.getElementById('feedBtn'),
    playBtn: document.getElementById('playBtn'),
    foodCount: document.getElementById('foodCount'),
    evolutionHistory: document.getElementById('evolutionHistory'),
    evolutionModal: document.getElementById('evolutionModal'),
    modalClose: document.getElementById('modalClose'),
    oldChar: document.getElementById('oldChar'),
    newChar: document.getElementById('newChar'),
    evolutionText: document.getElementById('evolutionText')
};

// 로컬 스토리지 로드
function loadGame() {
    const saved = localStorage.getItem('pomodoroTamagotchi');
    if (saved) {
        const loaded = JSON.parse(saved);
        gameState = { ...gameState, ...loaded };
        
        // 날짜 체크 (하루가 지났는지)
        if (gameState.lastDate !== new Date().toDateString()) {
            gameState.todayPomodoros = 0;
            gameState.totalTime = 0;
            gameState.lastDate = new Date().toDateString();
        }
    }
    updateUI();
}

// 게임 저장
function saveGame() {
    localStorage.setItem('pomodoroTamagotchi', JSON.stringify(gameState));
}

// UI 업데이트
function updateUI() {
    const currentEvolution = getCurrentEvolution();
    
    elements.character.textContent = currentEvolution.char;
    elements.characterName.textContent = currentEvolution.name;
    elements.level.textContent = gameState.level;
    
    elements.hungerBar.style.width = gameState.hunger + '%';
    elements.hungerValue.textContent = gameState.hunger + '%';
    
    const expPercent = (gameState.exp / gameState.expToNext) * 100;
    elements.expBar.style.width = expPercent + '%';
    elements.expValue.textContent = `${gameState.exp}/${gameState.expToNext}`;
    
    elements.todayPomodoros.textContent = gameState.todayPomodoros;
    elements.totalTime.textContent = gameState.totalTime + '분';
    elements.streak.textContent = gameState.streak + '일';
    elements.foodCount.textContent = gameState.food;
    
    updateMood();
    updateEvolutionHistory();
}

// 현재 진화 단계 가져오기
function getCurrentEvolution() {
    for (let i = evolutions.length - 1; i >= 0; i--) {
        if (gameState.level >= evolutions[i].level) {
            return evolutions[i];
        }
    }
    return evolutions[0];
}

// 기분 업데이트
function updateMood() {
    let mood = '';
    if (gameState.hunger > 70) {
        mood = '😊 기분 좋아요!';
    } else if (gameState.hunger > 40) {
        mood = '😐 배고파요...';
    } else if (gameState.hunger > 10) {
        mood = '😢 너무 배고파요!';
    } else {
        mood = '💀 굶주리고 있어요!';
    }
    elements.moodDisplay.textContent = mood;
}

// 타이머 표시 업데이트
function updateTimerDisplay() {
    const mins = String(timerState.minutes).padStart(2, '0');
    const secs = String(timerState.seconds).padStart(2, '0');
    elements.timerDisplay.textContent = `${mins}:${secs}`;
}

// 타이머 시작
function startTimer() {
    if (timerState.isRunning) return;
    
    timerState.isRunning = true;
    elements.startBtn.disabled = true;
    elements.pauseBtn.disabled = false;
    
    timerState.interval = setInterval(() => {
        if (timerState.seconds === 0) {
            if (timerState.minutes === 0) {
                // 타이머 완료!
                completePomodoro();
                return;
            }
            timerState.minutes--;
            timerState.seconds = 59;
        } else {
            timerState.seconds--;
        }
        updateTimerDisplay();
    }, 1000);
}

// 타이머 일시정지
function pauseTimer() {
    timerState.isRunning = false;
    clearInterval(timerState.interval);
    elements.startBtn.disabled = false;
    elements.pauseBtn.disabled = true;
}

// 타이머 리셋
function resetTimer() {
    pauseTimer();
    timerState.minutes = timerState.mode;
    timerState.seconds = 0;
    updateTimerDisplay();
}

// 뽀모도로 완료
function completePomodoro() {
    pauseTimer();
    
    // 보상 지급
    gameState.exp += 50;
    gameState.food += 1;
    gameState.todayPomodoros += 1;
    gameState.totalTime += timerState.mode;
    
    // 레벨업 체크
    checkLevelUp();
    
    // 배고픔 감소
    gameState.hunger = Math.max(0, gameState.hunger - 5);
    
    updateUI();
    saveGame();
    
    // 알림
    alert('🎉 뽀모도로 완료!\n🍖 먹이 +1\n✨ 경험치 +50');
    
    resetTimer();
}

// 레벨업 체크
function checkLevelUp() {
    if (gameState.exp >= gameState.expToNext) {
        const oldLevel = gameState.level;
        const oldEvolution = getCurrentEvolution();
        
        gameState.level++;
        gameState.exp = 0;
        gameState.expToNext = Math.floor(gameState.expToNext * 1.5);
        
        const newEvolution = getCurrentEvolution();
        
        // 진화했는지 체크
        if (oldEvolution.char !== newEvolution.char) {
            showEvolutionModal(oldEvolution, newEvolution);
            gameState.evolutionHistory.push({
                level: gameState.level,
                char: newEvolution.char,
                name: newEvolution.name,
                date: new Date().toLocaleDateString('ko-KR')
            });
        }
    }
}

// 진화 모달 표시
function showEvolutionModal(oldEvo, newEvo) {
    elements.oldChar.textContent = oldEvo.char;
    elements.newChar.textContent = newEvo.char;
    elements.evolutionText.textContent = `${oldEvo.name} → ${newEvo.name}`;
    elements.evolutionModal.classList.add('show');
}

// 먹이주기
function feedCharacter() {
    if (gameState.food <= 0) {
        alert('🍖 먹이가 없어요!\n뽀모도로를 완료해서 먹이를 얻으세요!');
        return;
    }
    
    gameState.food--;
    gameState.hunger = Math.min(100, gameState.hunger + 30);
    gameState.exp += 10;
    
    checkLevelUp();
    updateUI();
    saveGame();
    
    // 애니메이션
    elements.character.style.animation = 'none';
    setTimeout(() => {
        elements.character.style.animation = 'bounce 2s ease-in-out infinite';
    }, 10);
    
    alert('😋 냠냠! 맛있어요!');
}

// 놀아주기
function playWithCharacter() {
    gameState.exp += 20;
    gameState.hunger = Math.max(0, gameState.hunger - 10);
    
    checkLevelUp();
    updateUI();
    saveGame();
    
    alert('🎮 재밌게 놀았어요!\n✨ 경험치 +20');
}

// 진화 히스토리 업데이트
function updateEvolutionHistory() {
    elements.evolutionHistory.innerHTML = gameState.evolutionHistory
        .slice()
        .reverse()
        .map((evo, index) => `
            <div class="timeline-item">
                <span class="timeline-char">${evo.char}</span>
                <span class="timeline-text">Lv.${evo.level} ${evo.name} - ${evo.date}${index === 0 ? ' (현재)' : ''}</span>
            </div>
        `).join('');
}

// 이벤트 리스너
elements.startBtn.addEventListener('click', startTimer);
elements.pauseBtn.addEventListener('click', pauseTimer);
elements.resetBtn.addEventListener('click', resetTimer);
elements.feedBtn.addEventListener('click', feedCharacter);
elements.playBtn.addEventListener('click', playWithCharacter);
elements.modalClose.addEventListener('click', () => {
    elements.evolutionModal.classList.remove('show');
});

// 타이머 모드 변경
document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        if (timerState.isRunning) {
            alert('⏱️ 타이머가 실행 중입니다!');
            return;
        }
        
        document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        timerState.mode = parseInt(btn.dataset.mode);
        timerState.minutes = timerState.mode;
        timerState.seconds = 0;
        updateTimerDisplay();
    });
});

// 배고픔 자동 감소 (5분마다)
setInterval(() => {
    gameState.hunger = Math.max(0, gameState.hunger - 1);
    updateUI();
    saveGame();
}, 5 * 60 * 1000);

// 초기화
loadGame();
updateTimerDisplay();