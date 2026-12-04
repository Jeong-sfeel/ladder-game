const participantCountInput = document.getElementById("participantCount");
const createNameInputsBtn = document.getElementById("createNameInputsBtn");
const nameInputArea = document.getElementById("nameInputArea");
const startGameBtn = document.getElementById("startGameBtn");

const setupSection = document.getElementById("setupSection");
const gameSection = document.getElementById("gameSection");

const topNames = document.getElementById("topNames");
const bottomResults = document.getElementById("bottomResults");
const ladderCanvas = document.getElementById("ladderCanvas");
const ctx = ladderCanvas.getContext("2d");

const resetBtn = document.getElementById("resetBtn");

const resultModal = document.getElementById("resultModal");
const modalResultText = document.getElementById("modalResultText");
const closeModalBtn = document.getElementById("closeModalBtn");
const confirmBtn = document.getElementById("confirmBtn");
const confettiContainer = document.getElementById("confettiContainer");

let participants = [];
let results = [];
let horizontalLines = [];
let ladderPaths = [];
let isAnimating = false;
let usedParticipants = new Set();

const COLORS = [
    "#FF5C8A",
    "#6C4DF6",
    "#16A3A1",
    "#F29D38",
    "#4D8CF6",
    "#9B59B6",
    "#E74C3C",
    "#2ECC71",
    "#E67E22",
    "#34495E"
];


/* 이름 입력칸 만들기 */
function createNameInputs() {
    const count = Number(participantCountInput.value);

    if (count < 2 || count > 10) {
        alert("참여 인원수는 2명 이상 10명 이하로 입력해주세요.");
        return;
    }

    nameInputArea.innerHTML = "";

    for (let i = 0; i < count; i++) {
        const nameBox = document.createElement("div");
        nameBox.className = "name-box";

        nameBox.innerHTML = `
            <label for="name${i}">${i + 1}번 참여자</label>
            <input type="text" id="name${i}" class="name-input"
                   placeholder="이름을 입력하세요" maxlength="10">
        `;

        nameInputArea.appendChild(nameBox);
    }

    startGameBtn.disabled = false;
}


/* 결과 항목을 섞어 생성 */
function createResults(count) {
    const baseResults = [
        "🎁 선물 받기",
        "☕ 커피 사기",
        "🍗 치킨 쏘기",
        "🎉 면제권",
        "🍕 피자 쏘기",
        "💰 간식 사기",
        "🎮 게임 선택권",
        "🌟 행운의 주인공",
        "📸 사진 찍기",
        "🎵 노래 부르기"
    ];

    return shuffle([...baseResults]).slice(0, count);
}


/* 배열 섞기 */
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const randomIndex = Math.floor(Math.random() * (i + 1));
        [array[i], array[randomIndex]] = [array[randomIndex], array[i]];
    }
    return array;
}


/* 사다리 가로선 생성 */
function createLadderLines(count, rows) {
    const lines = [];

    for (let row = 0; row < rows; row++) {
        const rowLines = [];

        for (let col = 0; col < count - 1; col++) {
            // 바로 옆 가로선이 동시에 생기지 않도록 설정
            const previousExists = rowLines.includes(col - 1);

            if (!previousExists && Math.random() < 0.48) {
                rowLines.push(col);
            }
        }

        lines.push(rowLines);
    }

    return lines;
}


/* 이름 검증 및 게임 시작 */
function startGame() {
    const count = Number(participantCountInput.value);
    const inputElements = document.querySelectorAll(".name-input");

    participants = Array.from(inputElements).map((input) => input.value.trim());

    if (participants.length !== count || participants.some((name) => name === "")) {
        alert("모든 참여자의 이름을 입력해주세요.");
        return;
    }

    const duplicateNames = new Set(participants);
    if (duplicateNames.size !== participants.length) {
        alert("참여자 이름은 서로 다르게 입력해주세요.");
        return;
    }

    results = createResults(count);
    horizontalLines = createLadderLines(count, 13 + count);
    ladderPaths = [];
    usedParticipants = new Set();

    setupSection.classList.add("hidden");
    gameSection.classList.remove("hidden");

    renderGame();
}


/* 게임 화면 구성 */
function renderGame() {
    const count = participants.length;
    const personWidth = 620 / count;

    topNames.style.setProperty("--person-width", `${personWidth}px`);
    bottomResults.style.setProperty("--person-width", `${personWidth}px`);

    topNames.innerHTML = "";
    bottomResults.innerHTML = "";

    participants.forEach((name, index) => {
        const topName = document.createElement("button");
        topName.className = "top-name";
        topName.textContent = name;
        topName.dataset.index = index;

        topName.addEventListener("click", () => startLadderAnimation(index));
        topNames.appendChild(topName);
    });

    results.forEach((result) => {
        const resultElement = document.createElement("div");
        resultElement.className = "result-item";
        resultElement.textContent = "❓ 결과";
        bottomResults.appendChild(resultElement);
    });

    resizeAndDrawLadder();
}


/* 캔버스 크기와 사다리 그림 */
function resizeAndDrawLadder() {
    const count = participants.length;
    const minimumWidth = 620;
    const currentWidth = Math.max(minimumWidth, topNames.offsetWidth);

    ladderCanvas.width = currentWidth;
    ladderCanvas.height = 520;

    drawLadder();
}


/* 사다리 기본 그림 */
function drawLadder() {
    const width = ladderCanvas.width;
    const height = ladderCanvas.height;
    const count = participants.length;
    const paddingX = 35;
    const topPadding = 18;
    const bottomPadding = 18;

    ctx.clearRect(0, 0, width, height);

    const lineGap = (width - paddingX * 2) / (count - 1);
    const rowGap = (height - topPadding - bottomPadding) / horizontalLines.length;

    // 세로선
    ctx.lineWidth = 4;
    ctx.lineCap = "round";

    for (let i = 0; i < count; i++) {
        const x = paddingX + i * lineGap;

        ctx.beginPath();
        ctx.strokeStyle = COLORS[i % COLORS.length];
        ctx.moveTo(x, topPadding);
        ctx.lineTo(x, height - bottomPadding);
        ctx.stroke();
    }

    // 가로선
    ctx.strokeStyle = "#4a435d";
    ctx.lineWidth = 4;

    horizontalLines.forEach((rowLines, row) => {
        const y = topPadding + (row + 1) * rowGap;

        rowLines.forEach((col) => {
            const startX = paddingX + col * lineGap;
            const endX = paddingX + (col + 1) * lineGap;

            ctx.beginPath();
            ctx.moveTo(startX, y);
            ctx.lineTo(endX, y);
            ctx.stroke();
        });
    });
}


/* 특정 참가자의 실제 이동 경로 계산 */
function getLadderPath(startColumn) {
    const width = ladderCanvas.width;
    const height = ladderCanvas.height;
    const count = participants.length;
    const paddingX = 35;
    const topPadding = 18;
    const bottomPadding = 18;

    const lineGap = (width - paddingX * 2) / (count - 1);
    const rowGap = (height - topPadding - bottomPadding) / horizontalLines.length;

    let currentColumn = startColumn;

    const points = [
        {
            x: paddingX + currentColumn * lineGap,
            y: topPadding
        }
    ];

    horizontalLines.forEach((rowLines, row) => {
        const y = topPadding + (row + 1) * rowGap;

        // 현재 세로선 위치까지 아래로 이동
        points.push({
            x: paddingX + currentColumn * lineGap,
            y: y
        });

        // 오른쪽 가로선이 있으면 오른쪽으로 이동
        if (rowLines.includes(currentColumn)) {
            currentColumn += 1;

            points.push({
                x: paddingX + currentColumn * lineGap,
                y: y
            });
        }

        // 왼쪽 가로선이 있으면 왼쪽으로 이동
        else if (rowLines.includes(currentColumn - 1)) {
            currentColumn -= 1;

            points.push({
                x: paddingX + currentColumn * lineGap,
                y: y
            });
        }
    });

    // 마지막 아래쪽까지 이동
    points.push({
        x: paddingX + currentColumn * lineGap,
        y: height - bottomPadding
    });

    return {
        points: points,
        finalColumn: currentColumn
    };
}


/* 사다리 애니메이션 */
function startLadderAnimation(participantIndex) {
    if (isAnimating || usedParticipants.has(participantIndex)) {
        return;
    }

    isAnimating = true;

    // 사용자가 클릭한 순간에 오디오를 준비해야 휴대폰(iOS Safari)에서도 팡파레가 들린다.
    getAudioContext();

    const selectedButton = document.querySelector(
        `.top-name[data-index="${participantIndex}"]`
    );

    selectedButton.classList.add("used");

    const pathData = getLadderPath(participantIndex);
    const points = pathData.points;
    const finalColumn = pathData.finalColumn;

    let segmentIndex = 0;
    let segmentProgress = 0;

    function animate() {
        drawLadder();

        // 지금까지 지나온 경로들을 그림
        ctx.beginPath();
        ctx.strokeStyle = "#ff2d72";
        ctx.lineWidth = 8;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.moveTo(points[0].x, points[0].y);

        for (let i = 1; i <= segmentIndex; i++) {
            ctx.lineTo(points[i].x, points[i].y);
        }

        if (segmentIndex < points.length - 1) {
            const current = points[segmentIndex];
            const next = points[segmentIndex + 1];

            const x = current.x + (next.x - current.x) * segmentProgress;
            const y = current.y + (next.y - current.y) * segmentProgress;

            ctx.lineTo(x, y);
        }

        ctx.stroke();

        // 현재 이동 중인 공 표시
        let ballX;
        let ballY;

        if (segmentIndex < points.length - 1) {
            const current = points[segmentIndex];
            const next = points[segmentIndex + 1];

            ballX = current.x + (next.x - current.x) * segmentProgress;
            ballY = current.y + (next.y - current.y) * segmentProgress;
        } else {
            ballX = points[points.length - 1].x;
            ballY = points[points.length - 1].y;
        }

        ctx.beginPath();
        ctx.fillStyle = "#ffd21f";
        ctx.arc(ballX, ballY, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;
        ctx.arc(ballX, ballY, 10, 0, Math.PI * 2);
        ctx.stroke();

        segmentProgress += 0.055;

        if (segmentProgress >= 1) {
            segmentProgress = 0;
            segmentIndex += 1;
        }

        if (segmentIndex < points.length - 1) {
            requestAnimationFrame(animate);
        } else {
            finishLadderGame(participantIndex, finalColumn);
        }
    }

    requestAnimationFrame(animate);
}


/* 결과 처리 */
function finishLadderGame(participantIndex, finalColumn) {
    const bottomItems = document.querySelectorAll(".result-item");
    const selectedResult = results[finalColumn];

    bottomItems[finalColumn].textContent = selectedResult;
    bottomItems[finalColumn].style.background = "#ffd54f";
    bottomItems[finalColumn].style.transform = "scale(1.08)";
    bottomItems[finalColumn].style.transition = "0.25s";

    usedParticipants.add(participantIndex);
    isAnimating = false;

    setTimeout(() => {
        showResultModal(participants[participantIndex], selectedResult);
    }, 350);
}


/* 결과 팝업 표시 */
function showResultModal(name, result) {
    modalResultText.innerHTML = `
        <strong>${escapeHtml(name)}</strong>님의 최종 결과는<br>
        <span class="highlight-result">${escapeHtml(result)}</span>
    `;

    resultModal.classList.remove("hidden");
    createConfetti();
    playFanfare();
}


/* XSS 방지용 문자 처리 */
function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}


/* 팝업 닫기 */
function closeModal() {
    resultModal.classList.add("hidden");
    confettiContainer.innerHTML = "";
}


/* 오디오 컨텍스트: 처음 한 번 만들고 계속 재사용 (클릭할 때 호출) */
let sharedAudioContext = null;

function getAudioContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
        return null;
    }

    if (!sharedAudioContext) {
        sharedAudioContext = new AudioContextClass();
    }

    if (sharedAudioContext.state === "suspended") {
        sharedAudioContext.resume();
    }

    return sharedAudioContext;
}


/* 팡파레 효과음: 외부 mp3 파일 없이 브라우저에서 생성 */
function playFanfare() {
    const audioContext = getAudioContext();

    if (!audioContext) {
        return;
    }

    const notes = [
        { frequency: 523.25, time: 0.00, duration: 0.16 }, // C5
        { frequency: 659.25, time: 0.17, duration: 0.16 }, // E5
        { frequency: 783.99, time: 0.34, duration: 0.16 }, // G5
        { frequency: 1046.50, time: 0.54, duration: 0.48 } // C6
    ];

    notes.forEach((note) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.type = "triangle";
        oscillator.frequency.value = note.frequency;

        gainNode.gain.setValueAtTime(0.0001, audioContext.currentTime + note.time);
        gainNode.gain.exponentialRampToValueAtTime(
            0.22,
            audioContext.currentTime + note.time + 0.02
        );
        gainNode.gain.exponentialRampToValueAtTime(
            0.0001,
            audioContext.currentTime + note.time + note.duration
        );

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.start(audioContext.currentTime + note.time);
        oscillator.stop(audioContext.currentTime + note.time + note.duration + 0.03);
    });
}


/* 콘페티 생성 */
function createConfetti() {
    confettiContainer.innerHTML = "";

    const colors = [
        "#ff4f8b",
        "#6c4df6",
        "#ffd21f",
        "#19b6a8",
        "#ff8c42",
        "#4d8cf6"
    ];

    for (let i = 0; i < 110; i++) {
        const confetti = document.createElement("span");
        confetti.className = "confetti";

        confetti.style.left = `${Math.random() * 100}%`;
        confetti.style.backgroundColor =
            colors[Math.floor(Math.random() * colors.length)];

        confetti.style.animationDuration = `${1.8 + Math.random() * 2.4}s`;
        confetti.style.animationDelay = `${Math.random() * 0.6}s`;
        confetti.style.setProperty(
            "--move-x",
            `${-180 + Math.random() * 360}px`
        );

        if (Math.random() > 0.5) {
            confetti.style.borderRadius = "50%";
            confetti.style.width = "10px";
            confetti.style.height = "10px";
        }

        confettiContainer.appendChild(confetti);
    }
}


/* 처음으로 돌아가기 */
function resetGame() {
    // 공이 내려가는 중에 초기화하면 이전 애니메이션이 새 게임을 망가뜨리므로 무시한다.
    if (isAnimating) {
        return;
    }

    gameSection.classList.add("hidden");
    setupSection.classList.remove("hidden");

    usedParticipants = new Set();
    participants = [];
    results = [];
    horizontalLines = [];

    topNames.innerHTML = "";
    bottomResults.innerHTML = "";
}


/* 이벤트 연결 */
createNameInputsBtn.addEventListener("click", createNameInputs);
startGameBtn.addEventListener("click", startGame);
resetBtn.addEventListener("click", resetGame);

closeModalBtn.addEventListener("click", closeModal);
confirmBtn.addEventListener("click", closeModal);

window.addEventListener("resize", () => {
    if (!gameSection.classList.contains("hidden") && !isAnimating) {
        resizeAndDrawLadder();
    }
});


/* 페이지 최초 실행 시 기본 이름 입력칸 생성 */
createNameInputs();