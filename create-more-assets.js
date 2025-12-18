const fs = require('fs');
const { createCanvas } = require('canvas');


const barrierCanvas = createCanvas(80, 80);
const ctx = barrierCanvas.getContext('2d');


ctx.fillStyle = '#38261C';
ctx.beginPath();

ctx.roundRect(30, 10, 20, 70, 10);

ctx.roundRect(10, 30, 20, 10, 5);
ctx.roundRect(10, 20, 10, 20, 5);

ctx.roundRect(50, 40, 20, 10, 5);
ctx.roundRect(60, 25, 10, 25, 5);
ctx.fill();

const barrierBuffer = barrierCanvas.toBuffer('image/png');
fs.writeFileSync('./assets/barrier.png', barrierBuffer);

console.log('Created assets/barrier.png');



const bgCanvas = createCanvas(1200, 600);
const bgCtx = bgCanvas.getContext('2d');


bgCtx.fillStyle = '#E6DED6';
bgCtx.fillRect(0, 0, 1200, 600);


bgCtx.fillStyle = '#CDB296';
bgCtx.beginPath();
bgCtx.moveTo(0, 600);
for (let i = 0; i <= 1200; i += 200) {
    bgCtx.lineTo(i + 100, 400 + Math.random() * 100);
    bgCtx.lineTo(i + 200, 600);
}
bgCtx.fill();

const bgBuffer = bgCanvas.toBuffer('image/png');
fs.writeFileSync('./assets/backgame.png', bgBuffer);
console.log('Created assets/backgame.png');
