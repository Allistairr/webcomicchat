/**
 * Comic Chat - Simple Web Chat Application
 * Static hallway scene with character creation
 */

// Character class for the comic chat
class ComicCharacter {
    constructor(name, color, style, expression) {
        this.name = name;
        this.color = color;
        this.style = style;
        this.expression = expression;
        this.x = 0;
        this.y = 0;
        this.width = 100;
        this.height = 140;
    }

    // Get drawing position based on style
    getDrawPosition(canvasWidth, canvasHeight) {
        // Static positions for hallway scene
        const positions = [
            { x: canvasWidth * 0.2, y: canvasHeight - 80 },
            { x: canvasWidth * 0.4, y: canvasHeight - 80 },
            { x: canvasWidth * 0.6, y: canvasHeight - 80 },
            { x: canvasWidth * 0.8, y: canvasHeight - 80 }
        ];
        return positions[Math.floor(Math.random() * positions.length)];
    }

    draw(ctx, x, y) {
        // Draw character body
        ctx.fillStyle = this.color;
        ctx.fillRect(x - 25, y - 60, 50, 60);
        
        // Draw head
        ctx.beginPath();
        ctx.arc(x, y - 70, 25, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw eyes
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x - 10, y - 75, 5, 0, Math.PI * 2);
        ctx.arc(x + 10, y - 75, 5, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw expression
        ctx.fillStyle = '#000';
        if (this.expression === 'happy') {
            // Smiling
            ctx.beginPath();
            ctx.arc(x, y - 65, 8, 0, Math.PI);
            ctx.stroke();
        } else if (this.expression === 'sad') {
            // Frown
            ctx.beginPath();
            ctx.arc(x, y - 60, 8, Math.PI, 0);
            ctx.stroke();
        } else if (this.expression === 'surprised') {
            // Open mouth
            ctx.beginPath();
            ctx.arc(x, y - 65, 5, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Neutral
            ctx.beginPath();
            ctx.moveTo(x - 5, y - 65);
            ctx.lineTo(x + 5, y - 65);
            ctx.stroke();
        }
        
        // Draw name tag
        ctx.fillStyle = '#fff';
        ctx.fillRect(x - 30, y - 10, 60, 20);
        ctx.fillStyle = '#000';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.name || 'User', x, y + 3);
    }
}

// Global canvas height reference
const canvasHeight = 600;
