// Script to create placeholder assets for the Seismic Runner game

const fs = require('fs');
const { createCanvas } = require('canvas');

// Create logo.png
const logoCanvas = createCanvas(100, 100);
const logoCtx = logoCanvas.getContext('2d');

// Draw a simple logo using Seismic brand colors
logoCtx.fillStyle = '#38261C'; // Dark brown
logoCtx.fillRect(0, 0, 100, 100);

logoCtx.fillStyle = '#CDB296'; // Light brown
logoCtx.beginPath();
logoCtx.arc(50, 40, 20, 0, Math.PI * 2);
logoCtx.fill();

logoCtx.fillStyle = '#795231'; // Medium brown
logoCtx.font = 'bold 30px Arial';
logoCtx.textAlign = 'center';
logoCtx.fillText('S', 50, 70);

const logoBuffer = logoCanvas.toBuffer('image/png');
fs.writeFileSync('./assets/logo.png', logoBuffer);

// Create background.png
const bgCanvas = createCanvas(800, 500);
const bgCtx = bgCanvas.getContext('2d');

// Draw gradient background using Seismic brand colors
const gradient = bgCtx.createLinearGradient(0, 0, 800, 500);
gradient.addColorStop(0, '#E6DED6'); // Off-white
gradient.addColorStop(1, '#CDB296'); // Light brown

bgCtx.fillStyle = gradient;
bgCtx.fillRect(0, 0, 800, 500);

// Add some decorative elements
bgCtx.fillStyle = 'rgba(121, 82, 49, 0.1)'; // Medium brown with transparency
for (let i = 0; i < 20; i++) {
    const x = Math.random() * 800;
    const y = Math.random() * 500;
    const radius = Math.random() * 20 + 5;
    bgCtx.beginPath();
    bgCtx.arc(x, y, radius, 0, Math.PI * 2);
    bgCtx.fill();
}

const bgBuffer = bgCanvas.toBuffer('image/png');
fs.writeFileSync('./assets/background.png', bgBuffer);

console.log('Assets created successfully!');