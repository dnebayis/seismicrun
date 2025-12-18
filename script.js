const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score-value');
const highScoreElement = document.getElementById('high-score-value');
const finalScoreElement = document.getElementById('final-score-value');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');

const backgroundMusic = new Audio('assets/music.mp3');
backgroundMusic.loop = true;
backgroundMusic.volume = 0.5;
let is_muted = false;

backgroundMusic.addEventListener('canplaythrough', () => { });
backgroundMusic.addEventListener('error', (e) => { });

function startBackgroundMusic() {
    if (!is_muted) {
        backgroundMusic.play().catch(err => {
            console.log('Music autoplay blocked.');
        });
    }
}

function toggleSound() {
    is_muted = !is_muted;
    if (is_muted) {
        backgroundMusic.pause();
        updateSoundButton(false);
    } else {
        backgroundMusic.play();
        updateSoundButton(true);
    }
}

function updateSoundButton(soundOn) {
    const soundBtn = document.getElementById('sound-btn');
    if (soundBtn) {
        if (soundOn) {
            soundBtn.innerHTML = `
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M11 5L6 9H2V15H6L11 19V5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M15.54 8.46C16.4774 9.39764 17.004 10.6692 17.004 11.995C17.004 13.3208 16.4774 14.5924 15.54 15.53" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M19.07 4.93C20.9447 6.80527 21.9979 9.34836 21.9979 12C21.9979 14.6516 20.9447 17.1947 19.07 19.07" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>`;
            soundBtn.setAttribute('aria-label', 'Mute Sound');
        } else {
            soundBtn.innerHTML = `
             <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M11 5L6 9H2V15H6L11 19V5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M23 9L17 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M17 9L23 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>`;
            soundBtn.setAttribute('aria-label', 'Unmute Sound');
        }
    }
}

const MAGNITUDE_COLORS = [
    '#523542', '#825A6D', '#A6924D', '#D1CCBF', '#161616',
    '#523542', '#825A6D', '#A6924D', '#D1CCBF'
];
let currentMagnitude = 1;

function checkMagnitudeUpdate() {
    const newMag = Math.floor(score / 150) + 1;
    if (newMag >= 25) {
        handleGameWin();
        return;
    }
    if (newMag > currentMagnitude) {
        currentMagnitude = newMag;
        showMagnitudeNotification(currentMagnitude);
        playSfx('mag');
    }
}

function handleGameOver() {
    playSfx('hit');
    gameRunning = false;
    const title = document.querySelector('#game-over-screen h2');
    if (title) title.textContent = "GAME OVER";

    const previewImg = document.getElementById('ticket-preview');
    if (previewImg) previewImg.classList.add('hidden');

    gameOverScreen.classList.remove('hidden');
    const finalScore = Math.floor(score);
    const finalScorePadded = finalScore.toString().padStart(5, '0');
    const finalMag = Math.floor(score / 150) + 1;
    finalScoreElement.textContent = finalScorePadded;
    generateTicketPreview(finalScorePadded, finalMag, false);
}

function handleGameWin() {
    playSfx('mag');
    gameRunning = false;
    const title = document.querySelector('#game-over-screen h2');
    if (title) title.textContent = "YOU WON!";

    const previewImg = document.getElementById('ticket-preview');
    if (previewImg) previewImg.classList.add('hidden');

    gameOverScreen.classList.remove('hidden');
    const finalScore = Math.floor(score);
    const finalScorePadded = finalScore.toString().padStart(5, '0');
    const finalMag = Math.floor(score / 150) + 1;
    finalScoreElement.textContent = finalScorePadded;
    generateTicketPreview(finalScorePadded, finalMag, true);
}

const shareBtn = document.getElementById('share-btn');
const downloadBtn = document.getElementById('download-btn');
if (shareBtn) {
    shareBtn.addEventListener('click', () => {
        shareResult();
    });
}
if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
        downloadTicket();
    });
}

let ticketDataUrl = null;

function generateTicketPreview(scoreVal, magVal, isWin = false) {
    const shareCanvas = document.createElement('canvas');
    shareCanvas.width = 1200;
    shareCanvas.height = 630;
    const sCtx = shareCanvas.getContext('2d');
    document.fonts.load('bold 60px "Pixelify Sans"').then(() => {
        drawTicketOnCanvas(sCtx, shareCanvas.width, shareCanvas.height, scoreVal, magVal, isWin);
        ticketDataUrl = shareCanvas.toDataURL();
        const previewImg = document.getElementById('ticket-preview');
        if (previewImg) {
            previewImg.src = ticketDataUrl;
            previewImg.classList.remove('hidden');
        }
    });
}

function drawTicketOnCanvas(sCtx, width, height, scoreVal, magVal, isWin) {
    const gradient = sCtx.createLinearGradient(0, 0, width, height);
    if (isWin) {
        gradient.addColorStop(0, '#8E6E26');
        gradient.addColorStop(0.5, '#F9D877');
        gradient.addColorStop(1, '#8E6E26');
    } else {
        gradient.addColorStop(0, '#1A0F0A');
        gradient.addColorStop(0.5, '#4A332A');
        gradient.addColorStop(1, '#1A0F0A');
    }
    sCtx.fillStyle = gradient;
    sCtx.fillRect(0, 0, width, height);

    if (isWin) {
        drawBlurredOrb(sCtx, 200, 200, 300, '#FFFFFF', 0.3);
        drawBlurredOrb(sCtx, 1000, 500, 400, '#D4AF37', 0.4);
    } else {
        drawBlurredOrb(sCtx, 200, 200, 300, '#FF5A5F', 0.4);
        drawBlurredOrb(sCtx, 1000, 500, 400, '#CDB296', 0.2);
        drawBlurredOrb(sCtx, 600, 315, 500, '#795231', 0.3);
    }

    const cardX = 200;
    const cardY = 100;
    const cardW = 800;
    const cardH = 430;
    const cardRadius = 40;

    sCtx.save();
    roundRect(sCtx, cardX, cardY, cardW, cardH, cardRadius);
    sCtx.clip();
    sCtx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    sCtx.fillRect(cardX, cardY, cardW, cardH);
    const glossGrad = sCtx.createLinearGradient(cardX, cardY, cardX, cardY + 200);
    glossGrad.addColorStop(0, 'rgba(255, 255, 255, 0.15)');
    glossGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    sCtx.fillStyle = glossGrad;
    sCtx.fillRect(cardX, cardY, cardW, 200);
    sCtx.restore();

    sCtx.save();
    sCtx.lineWidth = 2;
    const borderGrad = sCtx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    borderGrad.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
    borderGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.1)');
    borderGrad.addColorStop(1, 'rgba(255, 255, 255, 0.4)');
    sCtx.strokeStyle = borderGrad;
    roundRect(sCtx, cardX, cardY, cardW, cardH, cardRadius);
    sCtx.stroke();
    sCtx.restore();

    if (images.flyingMonster.complete && images.flyingMonster.naturalWidth > 0) {
        const fWidth = images.flyingMonster.naturalWidth / 2;
        const fHeight = images.flyingMonster.naturalHeight;
        sCtx.drawImage(images.flyingMonster, 0, 0, fWidth, fHeight, 900, 20, 130, 100);
    }
    if (images.character.complete && images.character.naturalWidth > 0) {
        const cWidth = images.character.naturalWidth / 4;
        const cHeight = images.character.naturalHeight / 2;
        const col = 2;
        const row = 0;
        sCtx.drawImage(images.character, col * cWidth, row * cHeight, cWidth, cHeight, 120, 220, 240, 360);
    }

    sCtx.textAlign = 'center';
    sCtx.fillStyle = isWin ? '#FFFFFF' : '#E6DED6';
    sCtx.font = 'bold 80px "Pixelify Sans", sans-serif';
    sCtx.shadowColor = 'rgba(0,0,0,0.5)';
    sCtx.shadowBlur = 20;

    if (isWin) {
        sCtx.fillText('GAME WON', 600, 200);
        sCtx.font = 'bold 30px "Pixelify Sans", sans-serif';
        sCtx.fillStyle = '#FFFFFF';
        sCtx.fillText('CONGRATULATIONS YOU WON THE GAME', 600, 250);
    } else {
        sCtx.fillText('SEISMIC RUNNER', 600, 240);
    }
    sCtx.shadowBlur = 0;
    sCtx.strokeStyle = 'rgba(205, 178, 150, 0.5)';
    sCtx.lineWidth = 1;
    sCtx.beginPath();
    sCtx.moveTo(350, 280);
    sCtx.lineTo(850, 280);
    sCtx.stroke();
    sCtx.textAlign = 'center';
    sCtx.font = 'bold 24px "Suisse Intl", sans-serif';
    sCtx.fillStyle = isWin ? '#FFFFFF' : '#CDB296';
    sCtx.fillText('FINAL SCORE', 450, 330);
    sCtx.font = '60px "Pixelify Sans", sans-serif';
    sCtx.fillStyle = isWin ? '#FFFFFF' : '#FF5A5F';
    sCtx.fillText(scoreVal.toString(), 450, 400);
    sCtx.font = 'bold 24px "Suisse Intl", sans-serif';
    sCtx.fillStyle = isWin ? '#FFFFFF' : '#CDB296';
    sCtx.fillText('MAG LEVEL', 750, 330);
    sCtx.font = '60px "Pixelify Sans", sans-serif';
    sCtx.fillStyle = isWin ? '#FFFFFF' : '#FF5A5F';
    sCtx.fillText(magVal.toString(), 750, 400);
    sCtx.font = '18px "Suisse Intl", sans-serif';
    sCtx.fillStyle = isWin ? 'rgba(255,255,255,0.8)' : 'rgba(230, 222, 214, 0.6)';
    sCtx.fillText('@SeismicSys  •  seismic.systems', 600, 480);
}

function shareResult() {
    const currentMag = Math.floor(score / 150) + 1;
    const scorePadded = Math.floor(score).toString().padStart(5, '0');
    const tweetText = `The ground is shaking! 🌋\n\nJust survived up to MAG ${currentMag} in Seismic Runner.\nFinal Score: ${scorePadded}\n\nPlay now: https://seismicrun.vercel.app/\n\n@SeismicSys`;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}`;
    window.open(twitterUrl, '_blank');
}

function downloadTicket() {
    if (!ticketDataUrl) {
        const finalScore = Math.floor(score);
        const finalScorePadded = finalScore.toString().padStart(5, '0');
        const finalMag = Math.floor(score / 150) + 1;
        generateTicketPreview(finalScorePadded, finalMag, false);
    }
    if (ticketDataUrl) {
        const link = document.createElement('a');
        link.download = `SeismicTicket_${Math.floor(score)}.png`;
        link.href = ticketDataUrl;
        link.click();
    }
}

function drawBlurredOrb(ctx, x, y, r, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.filter = 'blur(60px)';
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

const images = {
    barrier: new Image(),
    character: new Image(),
    flyingMonster: new Image(),
    gameBackground: new Image()
};

images.character.src = 'assets/character.png';
images.flyingMonster.src = 'assets/flying_monster.png';
images.barrier.src = 'assets/barrier.png';
images.gameBackground.src = 'assets/backgame.png';

function resizeCanvas() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
}
resizeCanvas();
window.addEventListener('resize', function () {
    resizeCanvas();
    if (typeof player !== 'undefined') {
        player.y = canvas.height - player.height - GROUND_HEIGHT;
        player.groundY = canvas.height - player.height - GROUND_HEIGHT;
        ground.y = canvas.height - GROUND_HEIGHT;
    }
    hazards.length = 0;
});

const GRAVITY = 0.6;
const JUMP_POWER = 15;
const JUMP_STRENGTH = -15;
const JUMP_RELEASE_DAMPING = 0.6;
const DUCK_GRAVITY_MULTIPLIER = 2.0;

const BASE_SPEED = 8;
const SPEED_INCREASE_RATE = 0.001;
const MAX_SPEED = 20;
const GROUND_HEIGHT = 40;

const BASE_MIN_SPACING = 100;
const BASE_MAX_SPACING = 250;
const MIN_SPACING_FLOOR = 50;
const SPACING_SCALE_FACTOR = 0.6;

let currentSpeed = BASE_SPEED;
let score = 0;
let gameRunning = false;
let gameStarted = false;
let isPaused = false;
let frames = 0;
let animationId;
let lastHazardSpawnFrame = 0;
let nextHazardSpawnDelay = 0;
let difficultyLevel = 0;
let highScore = 0;

if (localStorage.getItem('seismicRunnerHighScore')) {
    highScore = parseInt(localStorage.getItem('seismicRunnerHighScore'));
    highScoreElement.textContent = highScore.toString().padStart(5, '0');
}

class StoneMan {
    constructor() {
        this.width = 130;
        this.height = 195;
        this.x = 70;
        this.vertical_speed = 0;
        this.gravity = GRAVITY;
        this.jump_power = JUMP_POWER;
        this.is_on_ground = true;
        this.ground_level = canvas.height - this.height - GROUND_HEIGHT;
        this.y = this.ground_level;
        this.jumping = false;
        this.ducking = false;
        this.originalHeight = this.height;
        this.duckHeight = this.height / 2;
        this.groundY = this.ground_level;
        this.frameCount = 0;
        this.currentFrame = 0;
        this.animationSpeed = 10;
    }

    draw() {
        if (images.character.complete && images.character.naturalWidth > 0) {
            const numCols = 4;
            const numRows = 2;
            const frameWidth = images.character.naturalWidth / numCols;
            const frameHeight = images.character.naturalHeight / numRows;
            let col = 0;
            let row = 0;
            if (!gameStarted) {
                col = 0; row = 0;
            } else if (!gameRunning) {
                col = 3; row = 0;
            } else {
                if (this.jumping || !this.is_on_ground) {
                    col = 2; row = 0;
                } else if (this.ducking) {
                    this.frameCount++;
                    if (this.frameCount >= this.animationSpeed) {
                        this.frameCount = 0;
                        this.currentFrame = (this.currentFrame === 1) ? 2 : 1;
                    }
                    col = (this.currentFrame === 1) ? 2 : 3;
                    row = 1;
                } else {
                    this.frameCount++;
                    if (this.frameCount >= this.animationSpeed) {
                        this.frameCount = 0;
                        this.currentFrame = (this.currentFrame === 1) ? 2 : 1;
                    }
                    col = this.currentFrame;
                    row = 0;
                }
            }
            const sx = col * frameWidth;
            const sy = row * frameHeight;
            if (!this.ducking) {
                ctx.drawImage(images.character, sx, sy, frameWidth, frameHeight, this.x, this.y, this.width, this.height);
            } else {
                ctx.drawImage(images.character, sx, sy, frameWidth, frameHeight, this.x, this.y + (this.height - this.duckHeight) - 20, this.width, this.height);
            }
        } else {
            this.drawProcedural();
        }
    }

    drawProcedural() {
        ctx.fillStyle = '#795231';
        ctx.fillRect(this.x + 10, this.y, 40, 35);
        ctx.fillStyle = '#38261C';
        ctx.fillRect(this.x + 18, this.y + 12, 7, 7);
        ctx.fillRect(this.x + 35, this.y + 12, 7, 7);
        if (!this.ducking) {
            ctx.fillStyle = '#795231';
            ctx.fillRect(this.x, this.y + 35, 60, 35);
            const legOffset = Math.sin(frames / 5) * 3;
            ctx.fillRect(this.x + 10, this.y + 70, 14, 22 + legOffset);
            ctx.fillRect(this.x + 36, this.y + 70, 14, 22 - legOffset);
            const armOffset = Math.sin(frames / 5 + Math.PI) * 3;
            ctx.fillRect(this.x - 12, this.y + 40 + armOffset, 12, 8);
            ctx.fillRect(this.x + 60, this.y + 40 - armOffset, 12, 8);
        } else {
            ctx.fillStyle = '#795231';
            ctx.fillRect(this.x, this.y + 25, 60, 30);
            ctx.fillRect(this.x + 10, this.y + 55, 14, 15);
            ctx.fillRect(this.x + 36, this.y + 55, 14, 15);
        }
    }

    update() {
        this.vertical_speed = this.vertical_speed - this.gravity;
        this.y = this.y - this.vertical_speed;
        if (this.y >= this.ground_level) {
            this.y = this.ground_level;
            this.vertical_speed = 0;
            this.is_on_ground = true;
            this.jumping = false;
        } else {
            this.is_on_ground = false;
        }
    }

    jump() {
        if (this.is_on_ground && !this.ducking) {
            this.vertical_speed = this.jump_power;
            this.is_on_ground = false;
            this.jumping = true;
            playSfx('jump');
        }
    }

    releaseJump() {
        if (this.jumping && this.vertical_speed > 0) {
            this.vertical_speed *= JUMP_RELEASE_DAMPING;
        }
    }

    duck() {
        if (this.is_on_ground) {
            this.ducking = true;
            this.height = this.duckHeight;
            this.ground_level = canvas.height - this.height - GROUND_HEIGHT;
            this.y = this.ground_level;
        }
    }

    stand() {
        if (this.ducking) {
            this.ducking = false;
            this.height = this.originalHeight;
            this.ground_level = canvas.height - this.height - GROUND_HEIGHT;
            this.groundY = this.ground_level;
            if (this.y > this.ground_level) {
                this.y = this.ground_level;
            }
        }
    }
}

class Hazard {
    constructor(profile, xPosition = canvas.width) {
        this.profile = profile;
        this.x = xPosition;
        this.counted = false;
        this.frameTimer = 0;
        this.currentFrame = 0;
        if (profile.isFlying) {
            this.width = profile.width;
            this.height = profile.height;
            if (profile.yOverride !== undefined) {
                this.y = profile.yOverride;
            } else {
                this.y = canvas.height - GROUND_HEIGHT - 100;
            }
        } else {
            this.width = 65 + Math.random() * 40;
            this.height = profile.minHeight + Math.random() * (profile.maxHeight - profile.minHeight);
            this.y = canvas.height - this.height - GROUND_HEIGHT;
        }
    }

    draw() {
        if (this.profile.isFlying) {
            if (images.flyingMonster.complete) {
                const frameWidth = images.flyingMonster.naturalWidth / 2;
                const frameHeight = images.flyingMonster.naturalHeight;
                this.frameTimer++;
                if (this.frameTimer > 10) {
                    this.currentFrame = (this.currentFrame + 1) % 2;
                    this.frameTimer = 0;
                }
                const sx = this.currentFrame * frameWidth;
                ctx.drawImage(images.flyingMonster, sx, 0, frameWidth, frameHeight, this.x - 10, this.y - 10, this.width + 20, this.height + 20);
            } else {
                ctx.fillStyle = '#38261C';
                ctx.fillRect(this.x, this.y, this.width, this.height);
            }
        } else {
            ctx.drawImage(images.barrier, this.x, this.y, this.width, this.height);
        }
    }

    update(speed) {
        this.x -= speed;
    }

    isOffScreen() {
        return this.x + this.width < 0;
    }

    isPassed(playerX) {
        return !this.counted && this.x + this.width < playerX;
    }
}

class Ground {
    constructor() {
        this.y = canvas.height - GROUND_HEIGHT;
        this.height = GROUND_HEIGHT;
        this.x = 0;
        this.groundCanvas = document.createElement('canvas');
        this.groundCanvas.width = canvas.width + 100;
        this.groundCanvas.height = GROUND_HEIGHT;
        this.groundCtx = this.groundCanvas.getContext('2d');
        this.groundCtx.fillStyle = '#795231';
        this.groundCtx.fillRect(0, 0, this.groundCanvas.width, this.height);
        this.groundCtx.fillStyle = '#38261C';
        for (let i = 0; i < this.groundCanvas.width; i += 25) {
            this.groundCtx.fillRect(i, 0, 12, 4);
        }
        this.groundCtx.fillStyle = '#5D4028';
        for (let i = 0; i < this.groundCanvas.width; i += 30) {
            this.groundCtx.fillRect(i, 8, 15, 3);
        }
    }

    draw() {
        const offset = (-this.x) % 30;
        ctx.drawImage(this.groundCanvas, offset, this.y);
    }

    update(speed) {
        this.x += speed;
    }

    reset() {
        this.x = 0;
    }
}

class Background {
    constructor() {
        this.bgScale = 1;
        this.scaledWidth = 0;
        this.scaledHeight = 0;
        this.bgX = 0;
        this.bgY = 0;
        this.ready = false;
        this.scrollX = 0;
        this.parallaxSpeed = 0.5;
        this.bgCanvas = null;
        this.bgCtx = null;
    }

    draw() {
        if (!this.ready && images.gameBackground.complete && images.gameBackground.naturalHeight !== 0) {
            const scaleX = canvas.width / images.gameBackground.width;
            const scaleY = canvas.height / images.gameBackground.height;
            this.bgScale = Math.max(scaleX, scaleY);
            this.scaledWidth = images.gameBackground.width * this.bgScale;
            this.scaledHeight = images.gameBackground.height * this.bgScale;
            this.bgX = (canvas.width - this.scaledWidth) / 2;
            this.bgY = (canvas.height - this.scaledHeight) / 2;
            this.bgCanvas = document.createElement('canvas');
            this.bgCanvas.width = this.scaledWidth;
            this.bgCanvas.height = this.scaledHeight;
            this.bgCtx = this.bgCanvas.getContext('2d');
            this.bgCtx.drawImage(images.gameBackground, 0, 0, this.scaledWidth, this.scaledHeight);
            this.ready = true;
        }
        if (this.ready) {
            const patternWidth = this.scaledWidth;
            let drawX = (this.bgX - this.scrollX) % patternWidth;
            if (drawX > 0) drawX -= patternWidth;
            ctx.drawImage(this.bgCanvas, drawX, this.bgY);
            ctx.drawImage(this.bgCanvas, drawX + patternWidth, this.bgY);
            if (drawX + patternWidth < canvas.width) {
                ctx.drawImage(this.bgCanvas, drawX + patternWidth * 2, this.bgY);
            }
        } else {
            ctx.fillStyle = '#E6DED6';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
    }

    update(speed) {
        this.scrollX += speed * this.parallaxSpeed;
    }
}

function playSfx(type) {
    if (is_muted) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    if (type === 'jump') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(150, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
    } else if (type === 'hit') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
    } else if (type === 'mag') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, audioCtx.currentTime);
        osc.frequency.linearRampToValueAtTime(800, audioCtx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.5);
    }
}

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let player;
let ground;
let background;
let hazards = [];

function init() {
    player = new StoneMan();
    ground = new Ground();
    background = new Background();
    resizeCanvas();
}

window.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.code === 'ArrowUp') {
        event.preventDefault();
        if (!gameRunning && !gameStarted) {
            startGame();
        } else if (gameRunning) {
            player.jump();
        } else if (!gameRunning && gameStarted) {
            startGame();
        }
    }
    if (event.code === 'ArrowDown') {
        event.preventDefault();
        if (gameRunning) {
            player.duck();
        }
    }
    if (event.code === 'Escape') {
        if (gameRunning) {
            isPaused = !isPaused;
            const pauseScreen = document.getElementById('pause-screen');
            if (isPaused) {
                pauseScreen.classList.remove('hidden');
                backgroundMusic.pause();
            } else {
                pauseScreen.classList.add('hidden');
                if (!is_muted) backgroundMusic.play();
            }
        }
    }
});

window.addEventListener('keyup', (event) => {
    if (event.code === 'Space' || event.code === 'ArrowUp') {
        player.releaseJump();
    }
    if (event.code === 'ArrowDown') {
        player.stand();
    }
});

let mobileJumpPressed = false;

document.getElementById('jump-btn').addEventListener('mousedown', () => {
    if (!gameRunning && !gameStarted) {
        startGame();
    } else if (gameRunning) {
        player.jump();
        mobileJumpPressed = true;
    }
});

document.getElementById('jump-btn').addEventListener('mouseup', () => {
    if (mobileJumpPressed) {
        player.releaseJump();
        mobileJumpPressed = false;
    }
});

document.getElementById('jump-btn').addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (!gameRunning && !gameStarted) {
        startGame();
    } else if (gameRunning) {
        player.jump();
        mobileJumpPressed = true;
    }
});

document.getElementById('jump-btn').addEventListener('touchend', (e) => {
    e.preventDefault();
    if (mobileJumpPressed) {
        player.releaseJump();
        mobileJumpPressed = false;
    }
});

document.getElementById('duck-btn').addEventListener('touchstart', (e) => {
    e.preventDefault();
    if (gameRunning) player.duck();
});

document.getElementById('duck-btn').addEventListener('touchend', () => {
    if (gameRunning) player.stand();
});

function updateGameSpeed() {
    if (gameRunning && currentSpeed < MAX_SPEED) {
        currentSpeed += 0.001;
    }
    difficultyLevel = Math.floor((currentSpeed - BASE_SPEED) / 2);
}

function showMagnitudeNotification(magLevel) {
    const notifyBox = document.createElement('div');
    notifyBox.className = 'magnitude-popup';
    const text = document.createElement('div');
    text.className = 'magnitude-text';
    text.textContent = `MAG ${magLevel}`;
    const colorIndex = (magLevel - 1) % MAGNITUDE_COLORS.length;
    text.style.color = MAGNITUDE_COLORS[colorIndex];
    notifyBox.appendChild(text);
    const gameContainer = document.querySelector('.game-container');
    gameContainer.appendChild(notifyBox);
    setTimeout(() => {
        notifyBox.remove();
    }, 3000);
}

const OBSTACLE_CONFIG = {
    GROUND_WEIGHT: 0.7,
    AERIAL_WEIGHT: 0.3,
    MIN_RESPAWN_DELAY_FRAMES: 30,
    SAFETY_GAP_MULTIPLIER: 1.5
};

const HAZARD_PROFILES = {
    LOW_SINGLE: { type: 'LOW_SINGLE', minHeight: 60, maxHeight: 90, count: 1, spacing: 0 },
    MEDIUM_SINGLE: { type: 'MEDIUM_SINGLE', minHeight: 90, maxHeight: 110, count: 1, spacing: 0 },
    TALL_SINGLE: { type: 'TALL_SINGLE', minHeight: 120, maxHeight: 130, count: 1, spacing: 0 },
    DOUBLE_SMALL: { type: 'DOUBLE_SMALL', minHeight: 50, maxHeight: 70, count: 2, spacing: 10 },
    TRIPLE_SMALL: { type: 'TRIPLE_SMALL', minHeight: 50, maxHeight: 70, count: 3, spacing: 5 },
    DOUBLE_MEDIUM: { type: 'DOUBLE_MEDIUM', minHeight: 80, maxHeight: 100, count: 2, spacing: 15 }
};

function calculateSafeJumpDistance() {
    const jumpDuration = (2 * JUMP_POWER) / GRAVITY;
    return (currentSpeed * jumpDuration) * OBSTACLE_CONFIG.SAFETY_GAP_MULTIPLIER;
}

function spawnManagedObstacle() {
    const r = Math.random();
    let isAerial = false;
    if (score > 500 && r > OBSTACLE_CONFIG.GROUND_WEIGHT) {
        isAerial = true;
    }
    let profile;
    if (isAerial) {
        const heightRoll = Math.random();
        let flyType = 'MID';
        if (heightRoll < 0.4) flyType = 'LOW';
        else if (heightRoll < 0.8) flyType = 'MID';
        else flyType = 'HIGH';
        const groundY = canvas.height - GROUND_HEIGHT;
        let yPos;
        if (flyType === 'LOW') yPos = groundY - 140;
        else if (flyType === 'MID') yPos = groundY - 70;
        else yPos = groundY - 260;
        profile = {
            type: `AERIAL_${flyType}`,
            isFlying: true,
            width: 100,
            height: 80,
            yOverride: yPos,
            flyType: flyType,
            count: 1
        };
        hazards.push(new Hazard(profile, canvas.width + 50));
    } else {
        let availableKeys = ['LOW_SINGLE', 'MEDIUM_SINGLE'];
        if (score > 200) availableKeys.push('TALL_SINGLE', 'DOUBLE_SMALL');
        if (score > 500) availableKeys.push('TRIPLE_SMALL');
        if (score > 1000) availableKeys.push('DOUBLE_MEDIUM');
        const randomKey = availableKeys[Math.floor(Math.random() * availableKeys.length)];
        profile = HAZARD_PROFILES[randomKey];
        profile.isFlying = false;
        let startX = canvas.width + 50;
        const count = profile.count || 1;
        const spacing = profile.spacing || 0;
        for (let i = 0; i < count; i++) {
            const h = new Hazard(profile, startX);
            hazards.push(h);
            startX += h.width + spacing;
        }
    }
}

function handleObstacleManagement() {
    let canSpawn = false;
    if (hazards.length === 0) {
        canSpawn = true;
    } else {
        const lastHazard = hazards[hazards.length - 1];
        const distanceToLast = canvas.width - lastHazard.x;
        const minSafeDistance = calculateSafeJumpDistance();
        const speedScale = Math.max(0.4, BASE_SPEED / currentSpeed);
        const randomSpacing = (200 + Math.random() * 800) * speedScale;
        if (distanceToLast > minSafeDistance + randomSpacing) {
            canSpawn = true;
        }
    }
    if (canSpawn) {
        if (frames - lastHazardSpawnFrame > OBSTACLE_CONFIG.MIN_RESPAWN_DELAY_FRAMES) {
            spawnManagedObstacle();
            lastHazardSpawnFrame = frames;
        }
    }
}

function isColliding(player, hazard) {
    let playerBox = {
        x: player.x + 20,
        y: player.y + 10,
        width: player.width - 40,
        height: player.height - 20
    };
    if (player.ducking) {
        playerBox = {
            x: player.x + 20,
            y: player.y + (player.height - player.duckHeight) + 10,
            width: player.width - 40,
            height: player.duckHeight - 20
        };
    }
    let hazardBox = {
        x: hazard.x + 10,
        y: hazard.y + 10,
        width: hazard.width - 20,
        height: hazard.height - 20
    };
    if (hazard.profile.isFlying && hazard.profile.flyType === 'HIGH' && player.ducking) {
        return false;
    }
    if (hazard.profile.isFlying) {
        hazardBox = {
            x: hazard.x + 10,
            y: hazard.y + 15,
            width: hazard.width - 20,
            height: hazard.height - 25
        };
    }
    return playerBox.x < hazardBox.x + hazardBox.width &&
        playerBox.x + playerBox.width > hazardBox.x &&
        playerBox.y < hazardBox.y + hazardBox.height &&
        playerBox.y + playerBox.height > hazardBox.y;
}

function gameLoop() {
    if (isPaused) {
        requestAnimationFrame(gameLoop);
        return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    background.draw();
    if (gameRunning && gameStarted) {
        updateGameSpeed();
        score += currentSpeed * 0.025;
        const currentScoreDisplay = Math.floor(score);
        scoreElement.textContent = currentScoreDisplay.toString().padStart(5, '0');
        if (currentScoreDisplay > highScore) {
            highScore = currentScoreDisplay;
            highScoreElement.textContent = highScore.toString().padStart(5, '0');
            localStorage.setItem('seismicRunnerHighScore', highScore);
        }
        handleObstacleManagement();
        checkMagnitudeUpdate();
        player.update();
        background.update(currentSpeed);
        ground.update(currentSpeed);
        const numHazards = hazards.length;
        for (let i = numHazards - 1; i >= 0; i--) {
            const hazard = hazards[i];
            hazard.update(currentSpeed);
            if (hazard.isOffScreen()) {
                hazards.splice(i, 1);
                continue;
            }
            if (hazard.x < canvas.width) {
                hazard.draw();
            }
            if (hazard.x < player.x + player.width + 10 && hazard.x + hazard.width > player.x - 10) {
                if (isColliding(player, hazard)) {
                    handleGameOver();
                }
            }
        }
        ground.draw();
        player.draw();
        frames++;
    } else if (!gameStarted) {
        ground.draw();
        player.draw();
        startScreen.classList.remove('hidden');
        gameOverScreen.classList.add('hidden');
    } else {
        player.draw();

    }
    animationId = requestAnimationFrame(gameLoop);
}

document.addEventListener('DOMContentLoaded', () => {
    init();
    function startGame() {
        if (gameRunning) return;
        gameRunning = true;
        gameStarted = true;
        score = 0;
        currentSpeed = BASE_SPEED;
        difficultyLevel = 0;
        currentMagnitude = 1;
        frames = 0;
        lastHazardSpawnFrame = 0;
        nextHazardSpawnDelay = BASE_MIN_SPACING;
        hazards.length = 0;
        player.y = player.ground_level;
        player.vertical_speed = 0;
        player.is_on_ground = true;
        player.jumping = false;
        player.ducking = false;
        ticketDataUrl = null;
        ground.reset();
        startBackgroundMusic();
        startScreen.classList.add('hidden');
        gameOverScreen.classList.add('hidden');
    }
    if (startBtn) startBtn.addEventListener('click', startGame);
    if (restartBtn) restartBtn.addEventListener('click', startGame);
    canvas.addEventListener('click', () => {
        if (gameRunning) {
            player.jump();
        }
    });
    if (document.getElementById('sound-btn')) {
        document.getElementById('sound-btn').addEventListener('click', toggleSound);
    }
    gameLoop();
});