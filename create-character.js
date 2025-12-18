

const fs = require('fs');
const { createCanvas } = require('canvas');


const charCanvas = createCanvas(100, 100);
const charCtx = charCanvas.getContext('2d');


charCtx.fillStyle = '#38261C';


charCtx.beginPath();
charCtx.arc(50, 30, 15, 0, Math.PI * 2);
charCtx.fill();


charCtx.fillRect(45, 45, 10, 30);


charCtx.fillRect(40, 75, 8, 20);
charCtx.fillRect(52, 75, 8, 15);


charCtx.fillRect(35, 50, 15, 6);
charCtx.fillRect(50, 50, 15, 6);

const charBuffer = charCanvas.toBuffer('image/png');
fs.writeFileSync('./assets/main.png', charBuffer);

console.log('Running character created successfully!');