/**
 * Comic Chat Character Class
 * Procedurally generated cartoon/vector characters with expressions
 */

class ComicCharacter {
    constructor(id, name, color, style = 'hero', expression = 'neutral', x = 0, y = 0) {
        this.id = id;
        this.name = name;
        this.color = color;
        this.style = style; // hero, villain, alien, monster, heroine
        this.expression = expression; // neutral, happy, sad, surprised, angry, shocked, confused
        this.x = x;
        this.y = y;
        this.targetX = x;
        this.targetY = y;
        this.isMoving = false;
        this.moveSpeed = 2;
        this.isSpeaking = false;
        this.speechText = '';
        this.isThinking = false;
        this.thoughtText = '';
        this.width = 60;
        this.height = 80;
        this.scale = 1;
        this.expressionAnimation = 0;
        this.blinkTimer = 0;
        this.accessory = this.getStyleAccessory(style);
        this.floatingTexts = [];
        
        // Bounds for collision detection
        this.bounds = {
            x: x - 30,
            y: y - 60,
            width: 60,
            height: 120
        };
    }
    
    getStyleAccessory(style) {
        switch (style) {
            case 'hero':
                return 'cape';
            case 'villain':
                return 'horns';
            case 'sidekick':
                return 'bow';
            case 'alien':
                return 'antenna';
            case 'monster':
                return 'none';
            case 'heroine':
                return 'bow';
            default:
                return 'none';
        }
    }
    
    update(deltaTime) {
        // Movement interpolation
        if (this.isMoving && (this.x !== this.targetX || this.y !== this.targetY)) {
            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > this.moveSpeed) {
                this.x += (dx / distance) * this.moveSpeed;
                this.y += (dy / distance) * this.moveSpeed;
            } else {
                this.x = this.targetX;
                this.y = this.targetY;
                this.isMoving = false;
            }
            
            // Update bounds
            this.bounds.x = this.x - 30;
            this.bounds.y = this.y - 60;
        }
        
        // Blink animation
        this.blinkTimer += deltaTime;
        if (this.blinkTimer > 2000 + Math.random() * 3000) {
            this.blinkTimer = 0;
        }
        
        // Expression animation
        if (this.isSpeaking) {
            this.expressionAnimation += deltaTime * 0.01;
        } else {
            this.expressionAnimation = 0;
        }
        
        // Update floating texts
        this.updateFloatingTexts(deltaTime);
    }
    
    moveTo(x, y) {
        this.targetX = x;
        this.targetY = y;
        this.isMoving = true;
    }
    
    speak(text) {
        this.speechText = text;
        this.isSpeaking = true;
        this.expressionAnimation = 0;
    }
    
    think(text) {
        this.thoughtText = text;
        this.isThinking = true;
    }
    
    showFloatingText(text, color) {
        this.floatingTexts.push({
            text: text,
            color: color,
            x: this.x,
            y: this.y - 40,
            life: 1.0,
            offsetY: 0
        });
    }
    
    updateFloatingTexts(deltaTime) {
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const ft = this.floatingTexts[i];
            ft.life -= deltaTime * 0.002;
            ft.offsetY -= deltaTime * 0.03;
            
            if (ft.life <= 0) {
                this.floatingTexts.splice(i, 1);
            }
        }
    }
    
    /**
     * Draw character on canvas
     * @param {CanvasRenderingContext2D} ctx - The canvas context
     * @param {number} centerX - X center position for character
     * @param {number} centerY - Y center position for character
     */
    draw(ctx, centerX, centerY) {
        centerX = centerX !== undefined ? centerX : this.x;
        centerY = centerY !== undefined ? centerY : this.y;
        
        // Draw shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.beginPath();
        ctx.ellipse(centerX, centerY + 35, 25, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw body based on style
        this.drawBody(ctx, centerX, centerY);
        
        // Draw accessories
        this.drawAccessories(ctx, centerX, centerY);
        
        // Draw head
        this.drawHead(ctx, centerX, centerY);
        
        // Draw name tag if name exists
        if (this.name) {
            this.drawNameTag(ctx, centerX, centerY);
        }
        
        // Draw speech bubble if speaking
        if (this.isSpeaking && this.speechText) {
            this.drawSpeechBubble(ctx, centerX, centerY);
        }
        
        // Draw thought bubble if thinking
        if (this.isThinking && this.thoughtText) {
            this.drawThoughtBubble(ctx, centerX, centerY);
        }
        
        // Draw floating texts
        this.drawFloatingTexts(ctx, centerX, centerY);
    }
    
    drawFloatingTexts(ctx) {
        for (const ft of this.floatingTexts) {
            ctx.save();
            ctx.translate(ft.x, ft.y + ft.offsetY);
            ctx.globalAlpha = Math.max(0, ft.life);
            ctx.fillStyle = ft.color;
            ctx.font = 'bold 24px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(ft.text, 0, 0);
            ctx.restore();
        }
    }
    
    drawBody(ctx, centerX, centerY) {
        // Body shape based on style
        ctx.fillStyle = this.color;
        
        switch (this.style) {
            case 'hero':
                // Hero body - rounded rectangle with cape if accessory
                ctx.fillRect(centerX - 20, centerY + 10, 40, 40);
                // Collar
                ctx.fillStyle = '#fff';
                ctx.fillRect(centerX - 5, centerY + 10, 10, 15);
                break;
                
            case 'villain':
                // Villain body - sharper angles
                ctx.beginPath();
                ctx.moveTo(centerX - 20, centerY + 10);
                ctx.lineTo(centerX + 20, centerY + 10);
                ctx.lineTo(centerX + 25, centerY + 50);
                ctx.lineTo(centerX - 25, centerY + 50);
                ctx.closePath();
                ctx.fill();
                // Collar
                ctx.fillStyle = '#ff0000';
                ctx.fillRect(centerX - 5, centerY + 10, 10, 15);
                break;
                
            case 'alien':
                // Alien body - taller and narrower
                ctx.beginPath();
                ctx.moveTo(centerX - 15, centerY + 10);
                ctx.lineTo(centerX + 15, centerY + 10);
                ctx.lineTo(centerX + 18, centerY + 50);
                ctx.lineTo(centerX - 18, centerY + 50);
                ctx.closePath();
                ctx.fill();
                // Chest detail
                ctx.fillStyle = '#00ff00';
                ctx.fillRect(centerX - 5, centerY + 25, 10, 5);
                break;
                
            case 'monster':
                // Monster body - bulky
                ctx.beginPath();
                ctx.moveTo(centerX - 22, centerY + 10);
                ctx.lineTo(centerX + 22, centerY + 10);
                ctx.lineTo(centerX + 25, centerY + 50);
                ctx.lineTo(centerX - 25, centerY + 50);
                ctx.closePath();
                ctx.fill();
                // Fur texture
                ctx.fillStyle = '#654321';
                for (let i = 0; i < 5; i++) {
                    ctx.fillRect(centerX - 18 + i * 8, centerY + 20, 4, 4);
                    ctx.fillRect(centerX - 18 + i * 8, centerY + 35, 4, 4);
                }
                break;
                
            case 'heroine':
                // Heroine body - curved
                ctx.beginPath();
                ctx.moveTo(centerX - 18, centerY + 10);
                ctx.quadraticCurveTo(centerX + 20, centerY + 30, centerX + 22, centerY + 50);
                ctx.lineTo(centerX - 22, centerY + 50);
                ctx.quadraticCurveTo(centerX - 20, centerY + 30, centerX - 18, centerY + 10);
                ctx.closePath();
                ctx.fill();
                // Bow at chest
                ctx.fillStyle = '#ff00ff';
                ctx.beginPath();
                ctx.arc(centerX, centerY + 25, 5, 0, Math.PI * 2);
                ctx.fill();
                break;
        }
    }
    
    drawAccessories(ctx, centerX, centerY) {
        if (this.accessory === 'bow') {
            // Bow on head
            ctx.fillStyle = '#ff66cc';
            ctx.beginPath();
            ctx.arc(centerX, centerY - 35, 8, 0, Math.PI * 2);
            ctx.arc(centerX - 12, centerY - 40, 6, 0, Math.PI * 2);
            ctx.arc(centerX + 12, centerY - 40, 6, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.accessory === 'cape') {
            // Cape
            ctx.fillStyle = '#ff0000';
            ctx.beginPath();
            ctx.moveTo(centerX - 20, centerY + 10);
            ctx.lineTo(centerX - 35, centerY + 30);
            ctx.lineTo(centerX - 20, centerY + 50);
            ctx.fill();
        } else if (this.accessory === 'horns') {
            // Horns
            ctx.fillStyle = '#ffff00';
            ctx.beginPath();
            ctx.moveTo(centerX - 10, centerY - 25);
            ctx.lineTo(centerX - 20, centerY - 40);
            ctx.lineTo(centerX - 5, centerY - 30);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(centerX + 10, centerY - 25);
            ctx.lineTo(centerX + 20, centerY - 40);
            ctx.lineTo(centerX + 5, centerY - 30);
            ctx.fill();
        } else if (this.accessory === 'antenna') {
            // Antenna
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(centerX, centerY - 20);
            ctx.lineTo(centerX, centerY - 40);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(centerX, centerY - 40, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    drawHead(ctx, centerX, centerY) {
        // Head circle
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(centerX, centerY - 20, 25, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw expression
        this.drawEyes(ctx, centerX, centerY);
        this.drawMouth(ctx, centerX, centerY);
        this.drawEyebrows(ctx, centerX, centerY);
        this.drawHair(ctx, centerX, centerY);
    }
    
    drawEyes(ctx, centerX, centerY) {
        const eyeY = centerY - 25;
        const isBlinking = this.blinkTimer < 100;
        
        // Eye color
        ctx.fillStyle = '#000';
        
        if (this.expression === 'happy' || this.expression === 'love') {
            // Happy eyes - curved lines
            ctx.beginPath();
            ctx.moveTo(centerX - 10, eyeY);
            ctx.quadraticCurveTo(centerX - 5, eyeY - 5, centerX, eyeY);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(centerX, eyeY);
            ctx.quadraticCurveTo(centerX + 5, eyeY - 5, centerX + 10, eyeY);
            ctx.stroke();
        } else if (this.expression === 'shocked' || this.expression === 'angry') {
            // Shocked/Angry eyes - circles
            ctx.beginPath();
            ctx.arc(centerX - 6, eyeY, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(centerX + 6, eyeY, 3, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.expression === 'sad') {
            // Sad eyes - downward curves
            ctx.beginPath();
            ctx.moveTo(centerX - 10, eyeY);
            ctx.quadraticCurveTo(centerX - 5, eyeY + 5, centerX, eyeY);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(centerX, eyeY);
            ctx.quadraticCurveTo(centerX + 5, eyeY + 5, centerX + 10, eyeY);
            ctx.stroke();
        } else {
            // Neutral eyes - simple dots
            if (!isBlinking) {
                ctx.beginPath();
                ctx.arc(centerX - 6, eyeY, 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(centerX + 6, eyeY, 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
    
    drawMouth(ctx, centerX, centerY) {
        const mouthY = centerY - 5;
        const scale = this.expressionAnimation;
        
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        
        if (this.expression === 'happy' || this.expression === 'love') {
            // Happy mouth - smile
            ctx.beginPath();
            ctx.arc(centerX, mouthY + 3, 5, 0, Math.PI, false);
            ctx.stroke();
        } else if (this.expression === 'shocked') {
            // Shocked mouth - open O
            ctx.beginPath();
            ctx.arc(centerX, mouthY, 4, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.expression === 'angry') {
            // Angry mouth - simple line
            ctx.beginPath();
            ctx.moveTo(centerX - 5, mouthY);
            ctx.lineTo(centerX + 5, mouthY);
            ctx.stroke();
        } else if (this.expression === 'sad') {
            // Sad mouth - downward curve
            ctx.beginPath();
            ctx.moveTo(centerX - 5, mouthY);
            ctx.quadraticCurveTo(centerX, mouthY + 5, centerX + 5, mouthY);
            ctx.stroke();
        } else {
            // Neutral mouth - small line
            ctx.beginPath();
            ctx.moveTo(centerX - 3, mouthY);
            ctx.lineTo(centerX + 3, mouthY);
            ctx.stroke();
        }
    }
    
    drawEyebrows(ctx, centerX, centerY) {
        const browY = centerY - 32;
        
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        
        if (this.expression === 'happy' || this.expression === 'love') {
            // Happy eyebrows - curved up
            ctx.beginPath();
            ctx.moveTo(centerX - 12, browY - 2);
            ctx.quadraticCurveTo(centerX - 6, browY - 6, centerX, browY - 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(centerX, browY - 2);
            ctx.quadraticCurveTo(centerX + 6, browY - 6, centerX + 12, browY - 2);
            ctx.stroke();
        } else if (this.expression === 'angry') {
            // Angry eyebrows - slanted inward
            ctx.beginPath();
            ctx.moveTo(centerX - 12, browY - 2);
            ctx.lineTo(centerX - 4, browY + 4);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(centerX + 12, browY - 2);
            ctx.lineTo(centerX + 4, browY + 4);
            ctx.stroke();
        } else if (this.expression === 'shocked') {
            // Shocked eyebrows - arched up
            ctx.beginPath();
            ctx.moveTo(centerX - 12, browY);
            ctx.quadraticCurveTo(centerX - 6, browY - 8, centerX, browY);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(centerX, browY);
            ctx.quadraticCurveTo(centerX + 6, browY - 8, centerX + 12, browY);
            ctx.stroke();
        } else {
            // Neutral eyebrows - simple lines
            ctx.beginPath();
            ctx.moveTo(centerX - 12, browY);
            ctx.lineTo(centerX, browY);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(centerX, browY);
            ctx.lineTo(centerX + 12, browY);
            ctx.stroke();
        }
    }
    
    drawHair(ctx, centerX, centerY) {
        ctx.fillStyle = '#000';
        
        switch (this.style) {
            case 'hero':
                // Hero hair - spiky
                ctx.beginPath();
                ctx.moveTo(centerX - 25, centerY - 20);
                ctx.lineTo(centerX - 20, centerY - 40);
                ctx.lineTo(centerX - 10, centerY - 25);
                ctx.lineTo(centerX, centerY - 45);
                ctx.lineTo(centerX + 10, centerY - 25);
                ctx.lineTo(centerX + 20, centerY - 40);
                ctx.lineTo(centerX + 25, centerY - 20);
                ctx.fill();
                break;
                
            case 'villain':
                // Villain hair - sharp spikes
                ctx.beginPath();
                ctx.moveTo(centerX - 25, centerY - 15);
                ctx.lineTo(centerX - 20, centerY - 35);
                ctx.lineTo(centerX - 10, centerY - 20);
                ctx.lineTo(centerX, centerY - 40);
                ctx.lineTo(centerX + 10, centerY - 20);
                ctx.lineTo(centerX + 20, centerY - 35);
                ctx.lineTo(centerX + 25, centerY - 15);
                ctx.fill();
                break;
                
            case 'alien':
                // Alien hair - smooth
                ctx.beginPath();
                ctx.ellipse(centerX, centerY - 22, 27, 20, 0, 0, Math.PI * 2);
                ctx.fill();
                break;
                
            case 'monster':
                // Monster hair - wild
                ctx.beginPath();
                ctx.moveTo(centerX - 25, centerY - 15);
                ctx.lineTo(centerX - 20, centerY - 45);
                ctx.lineTo(centerX - 5, centerY - 30);
                ctx.lineTo(centerX, centerY - 50);
                ctx.lineTo(centerX + 5, centerY - 30);
                ctx.lineTo(centerX + 20, centerY - 45);
                ctx.lineTo(centerX + 25, centerY - 15);
                ctx.fill();
                break;
                
            case 'heroine':
                // Heroine hair - flowing
                ctx.beginPath();
                ctx.arc(centerX, centerY - 20, 26, Math.PI, 0);
                ctx.lineTo(centerX + 20, centerY + 10);
                ctx.quadraticCurveTo(centerX, centerY + 15, centerX - 20, centerY + 10);
                ctx.closePath();
                ctx.fill();
                break;
        }
    }
    
    drawNameTag(ctx, centerX, centerY) {
        const fontSize = 14;
        const textWidth = ctx.measureText(this.name).width;
        const padding = 6;
        const bgX = centerX - textWidth / 2 - padding;
        const bgY = centerY + 55;
        const bgWidth = textWidth + padding * 2;
        const bgHeight = fontSize + padding;
        
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.roundRect(bgX, bgY, bgWidth, bgHeight, 5);
        ctx.fill();
        ctx.stroke();
        
        ctx.fillStyle = '#000';
        ctx.font = 'bold ' + fontSize + 'px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.name, centerX, bgY + bgHeight / 2);
    }
    
    drawSpeechBubble(ctx, centerX, centerY) {
        const bubbleX = centerX + 20;
        const bubbleY = centerY - 60;
        const padding = 10;
        const fontSize = 14;
        
        ctx.font = fontSize + 'px Arial';
        const textWidth = ctx.measureText(this.speechText).width;
        const bubbleWidth = textWidth + padding * 2;
        const bubbleHeight = fontSize + padding * 2;
        
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        
        // Bubble body
        ctx.beginPath();
        ctx.roundRect(bubbleX, bubbleY, bubbleWidth, bubbleHeight, 10);
        ctx.fill();
        ctx.stroke();
        
        // Tail
        ctx.beginPath();
        ctx.moveTo(bubbleX + bubbleWidth, bubbleY + bubbleHeight - 10);
        ctx.lineTo(bubbleX + bubbleWidth + 10, bubbleY + bubbleHeight + 5);
        ctx.lineTo(bubbleX + bubbleWidth, bubbleY + bubbleHeight);
        ctx.fill();
        ctx.stroke();
        
        // Text
        ctx.fillStyle = '#000';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.speechText, bubbleX + bubbleWidth / 2, bubbleY + bubbleHeight / 2);
    }
    
    drawThoughtBubble(ctx, centerX, centerY) {
        const bubbleX = centerX + 20;
        const bubbleY = centerY - 70;
        const padding = 10;
        const fontSize = 14;
        
        ctx.font = fontSize + 'px Arial';
        const textWidth = ctx.measureText(this.thoughtText).width;
        const bubbleWidth = textWidth + padding * 2;
        const bubbleHeight = fontSize + padding * 2;
        
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        
        // Thought bubble (oval shape)
        ctx.beginPath();
        ctx.ellipse(bubbleX + bubbleWidth / 2, bubbleY + bubbleHeight / 2, bubbleWidth / 2, bubbleHeight / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // Tail
        ctx.beginPath();
        ctx.moveTo(bubbleX + bubbleWidth, bubbleY + bubbleHeight);
        ctx.quadraticCurveTo(bubbleX + bubbleWidth + 15, bubbleY + bubbleHeight + 20, bubbleX + bubbleWidth - 10, bubbleY + bubbleHeight + 30);
        ctx.lineTo(bubbleX + bubbleWidth - 20, bubbleY + bubbleHeight + 10);
        ctx.lineTo(bubbleX + bubbleWidth, bubbleY + bubbleHeight);
        ctx.fill();
        ctx.stroke();
        
        // Text
        ctx.fillStyle = '#000';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.thoughtText, bubbleX + bubbleWidth / 2, bubbleY + bubbleHeight / 2);
    }
    
    contains(x, y) {
        return x >= this.bounds.x && 
               x <= this.bounds.x + this.bounds.width && 
               y >= this.bounds.y && 
               y <= this.bounds.y + this.bounds.height;
    }
    
    serialize() {
        return {
            id: this.id,
            name: this.name,
            color: this.color,
            style: this.style,
            expression: this.expression,
            x: this.x,
            y: this.y,
            targetX: this.targetX,
            targetY: this.targetY,
            isMoving: this.isMoving,
            isSpeaking: this.isSpeaking,
            speechText: this.speechText
        };
    }
    
    static deserialize(data) {
        const char = new ComicCharacter(
            data.id,
            data.name,
            data.color,
            data.style,
            data.expression
        );
        char.x = data.x;
        char.y = data.y;
        char.targetX = data.targetX;
        char.targetY = data.targetY;
        char.isMoving = data.isMoving || false;
        char.isSpeaking = data.isSpeaking || false;
        char.speechText = data.speechText || '';
        return char;
    }
}
