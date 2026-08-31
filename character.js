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
        
        // Stop speaking after 3 seconds
        setTimeout(() => {
            this.isSpeaking = false;
            this.speechText = '';
        }, 3000);
    }
    
    think(text) {
        this.thoughtText = text;
        this.isThinking = true;
        
        setTimeout(() => {
            this.isThinking = false;
            this.thoughtText = '';
        }, 4000);
    }
    
    showFloatingText(text, color = '#000') {
        this.floatingTexts.push({
            text: text,
            color: color,
            x: this.x,
            y: this.y - 80,
            life: 1.0,
            offsetY: 0
        });
    }
    
    updateFloatingTexts(deltaTime) {
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const ft = this.floatingTexts[i];
            ft.life -= deltaTime * 0.002;
            ft.offsetY -= deltaTime * 0.1;
            ft.y += ft.offsetY;
            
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
     * @param {number} scale - Scale factor for drawing
     */
    draw(ctx, centerX = 0, centerY = 0, scale = 1) {
        // Save context for scaling
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.scale(scale, scale);
        
        // Draw shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.beginPath();
        ctx.ellipse(0, 35, 25, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw body based on style
        this.drawBody(ctx, 0, 0);
        
        // Draw accessories
        this.drawAccessories(ctx, 0, 0);
        
        // Draw head
        this.drawHead(ctx, 0, 0);
        
        // Draw name tag if name exists
        if (this.name) {
            this.drawNameTag(ctx, 0, 0);
        }
        
        // Draw speech bubble if speaking
        if (this.isSpeaking && this.speechText) {
            this.drawSpeechBubble(ctx, 0, 0);
        }
        
        // Draw thought bubble if thinking
        if (this.isThinking && this.thoughtText) {
            this.drawThoughtBubble(ctx, 0, 0);
        }
        
        // Draw floating texts
        this.drawFloatingTexts(ctx);
        
        ctx.restore();
    }
    
    drawFloatingTexts(ctx) {
        for (const ft of this.floatingTexts) {
            ctx.save();
            ctx.translate(ft.x, ft.y);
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
            ctx.arc(centerX - 20, centerY - 65, 12, 0, Math.PI * 2);
            ctx.arc(centerX + 20, centerY - 65, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#cc0066';
            ctx.beginPath();
            ctx.arc(centerX, centerY - 65, 8, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.accessory === 'glasses') {
            // Glasses
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 2;
            ctx.strokeRect(centerX - 18, centerY - 50, 12, 8);
            ctx.strokeRect(centerX + 6, centerY - 50, 12, 8);
            ctx.beginPath();
            ctx.moveTo(centerX - 6, centerY - 46);
            ctx.lineTo(centerX + 6, centerY - 46);
            ctx.stroke();
        } else if (this.accessory === 'antenna') {
            // Antenna
            ctx.strokeStyle = '#ff00ff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(centerX, centerY - 70);
            ctx.lineTo(centerX, centerY - 85);
            ctx.stroke();
            ctx.fillStyle = '#ff00ff';
            ctx.beginPath();
            ctx.arc(centerX, centerY - 85, 3, 0, Math.PI * 2);
            ctx.fill();
            // Blinking light
            if (Math.floor(Date.now() / 200) % 2 === 0) {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(centerX, centerY - 85, 2, 0, Math.PI * 2);
                ctx.fill();
            }
        } else if (this.accessory === 'cape') {
            // Cape
            ctx.fillStyle = '#ff0000';
            ctx.beginPath();
            ctx.moveTo(centerX, centerY + 10);
            ctx.lineTo(centerX + 30, centerY + 50);
            ctx.lineTo(centerX + 35, centerY + 55);
            ctx.lineTo(centerX + 25, centerY + 55);
            ctx.lineTo(centerX + 10, centerY + 50);
            ctx.lineTo(centerX, centerY + 50);
            ctx.lineTo(centerX - 10, centerY + 50);
            ctx.lineTo(centerX - 25, centerY + 55);
            ctx.lineTo(centerX - 35, centerY + 55);
            ctx.lineTo(centerX - 30, centerY + 50);
            ctx.closePath();
            ctx.fill();
            // Cape pattern
            ctx.strokeStyle = '#cc0000';
            ctx.lineWidth = 1;
            for (let i = 0; i < 4; i++) {
                ctx.beginPath();
                ctx.moveTo(centerX - 20 + i * 10, centerY + 20);
                ctx.lineTo(centerX - 25 + i * 12, centerY + 50);
                ctx.stroke();
            }
        } else if (this.accessory === 'horns') {
            // Horns
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.moveTo(centerX - 20, centerY - 70);
            ctx.lineTo(centerX - 28, centerY - 90);
            ctx.lineTo(centerX - 12, centerY - 80);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(centerX + 20, centerY - 70);
            ctx.lineTo(centerX + 28, centerY - 90);
            ctx.lineTo(centerX + 12, centerY - 80);
            ctx.fill();
        }
    }
    
    drawHead(ctx, centerX, centerY) {
        // Head shape based on style
        ctx.fillStyle = this.style === 'hero' ? '#ffdbac' : 
                        this.style === 'villain' ? '#c9c9c9' : 
                        this.style === 'alien' ? '#90ee90' : 
                        this.style === 'monster' ? '#deb887' : '#ffdbac';
        
        switch (this.style) {
            case 'hero':
                // Hero head - round
                ctx.beginPath();
                ctx.arc(centerX, centerY - 55, 28, 0, Math.PI * 2);
                ctx.fill();
                break;
                
            case 'villain':
                // Villain head - square
                ctx.beginPath();
                ctx.roundRect(centerX - 28, centerY - 83, 56, 56, 5);
                ctx.fill();
                break;
                
            case 'alien':
                // Alien head - tall
                ctx.beginPath();
                ctx.ellipse(centerX, centerY - 55, 20, 30, 0, 0, Math.PI * 2);
                ctx.fill();
                break;
                
            case 'monster':
                // Monster head - lumpy
                ctx.beginPath();
                ctx.arc(centerX - 10, centerY - 60, 25, 0, Math.PI * 2);
                ctx.arc(centerX + 10, centerY - 50, 25, 0, Math.PI * 2);
                ctx.fill();
                break;
                
            case 'heroine':
                // Heroine head - round with bow area
                ctx.beginPath();
                ctx.arc(centerX, centerY - 55, 26, 0, Math.PI * 2);
                ctx.fill();
                break;
        }
        
        // Draw eyes
        this.drawEyes(ctx, centerX, centerY);
        
        // Draw mouth
        this.drawMouth(ctx, centerX, centerY);
        
        // Draw eyebrows
        this.drawEyebrows(ctx, centerX, centerY);
        
        // Draw hair
        this.drawHair(ctx, centerX, centerY);
    }
    
    drawEyes(ctx, centerX, centerY) {
        ctx.fillStyle = '#000';
        const eyeY = centerY - 60;
        
        // Blink animation
        const isBlinking = this.blinkTimer < 100;
        
        if (this.expression === 'happy') {
            // Happy eyes (closed/C shape)
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(centerX - 12, eyeY, 5, 0, Math.PI, false);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(centerX + 12, eyeY, 5, 0, Math.PI, false);
            ctx.stroke();
        } else if (this.expression === 'sad') {
            // Sad eyes
            ctx.beginPath();
            ctx.arc(centerX - 12, eyeY, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(centerX + 12, eyeY, 5, 0, Math.PI * 2);
            ctx.fill();
            // Tears
            if (this.expressionAnimation > 0) {
                ctx.fillStyle = '#00aaff';
                ctx.beginPath();
                ctx.arc(centerX - 12, eyeY + 8, 2, 0, Math.PI * 2);
                ctx.fill();
            }
        } else if (this.expression === 'surprised') {
            // Surprised eyes (large)
            ctx.beginPath();
            ctx.arc(centerX - 12, eyeY, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(centerX - 12, eyeY - 2, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(centerX + 12, eyeY, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(centerX + 12, eyeY - 2, 2, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.expression === 'angry') {
            // Angry eyes
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(centerX - 18, eyeY - 3);
            ctx.lineTo(centerX - 6, eyeY + 3);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(centerX + 18, eyeY - 3);
            ctx.lineTo(centerX + 6, eyeY + 3);
            ctx.stroke();
        } else if (this.expression === 'shocked') {
            // Shocked eyes
            ctx.beginPath();
            ctx.arc(centerX - 12, eyeY, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(centerX + 12, eyeY, 6, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.expression === 'confused') {
            // Confused eyes (one raised)
            ctx.beginPath();
            ctx.arc(centerX - 12, eyeY, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(centerX + 7, eyeY - 6);
            ctx.lineTo(centerX + 17, eyeY - 6);
            ctx.stroke();
        } else {
            // Neutral eyes
            if (!isBlinking) {
                ctx.beginPath();
                ctx.arc(centerX - 12, eyeY, 5, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#fff';
                ctx.beginPath();
                ctx.arc(centerX - 12, eyeY - 2, 2, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(centerX + 12, eyeY, 5, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(centerX + 12, eyeY - 2, 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
    
    drawMouth(ctx, centerX, centerY) {
        const mouthY = centerY - 35;
        const scale = this.expression === 'shocked' ? 1.2 : 1;
        
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#000';
        
        if (this.expression === 'happy') {
            // Happy mouth (C shape)
            ctx.beginPath();
            ctx.arc(centerX, mouthY + 2, 8, 0, Math.PI, false);
            ctx.stroke();
            // Tongue
            if (this.expressionAnimation > 0) {
                ctx.fillStyle = '#ff6666';
                ctx.beginPath();
                ctx.arc(centerX, mouthY + 6, 2, 0, Math.PI * 2);
                ctx.fill();
            }
        } else if (this.expression === 'sad') {
            // Sad mouth
            ctx.beginPath();
            ctx.arc(centerX, mouthY + 8, 8, Math.PI, 0);
            ctx.stroke();
        } else if (this.expression === 'surprised') {
            // Surprised mouth (O shape)
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.ellipse(centerX, mouthY, 4, 6, 0, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.expression === 'angry') {
            // Angry mouth
            ctx.beginPath();
            ctx.moveTo(centerX - 8, mouthY + 8);
            ctx.lineTo(centerX + 8, mouthY + 8);
            ctx.stroke();
        } else if (this.expression === 'shocked') {
            // Shocked mouth
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.ellipse(centerX, mouthY + 2, 6, 8, 0, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.expression === 'confused') {
            // Confused mouth
            ctx.beginPath();
            ctx.moveTo(centerX - 8, mouthY + 6);
            ctx.quadraticCurveTo(centerX, mouthY + 10, centerX + 8, mouthY + 6);
            ctx.stroke();
        } else {
            // Neutral mouth
            ctx.beginPath();
            ctx.moveTo(centerX - 6, mouthY + 4);
            ctx.lineTo(centerX + 6, mouthY + 4);
            ctx.stroke();
        }
    }
    
    drawEyebrows(ctx, centerX, centerY) {
        const browY = centerY - 70;
        
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#000';
        
        if (this.expression === 'happy') {
            // Happy eyebrows (upward curve)
            ctx.beginPath();
            ctx.moveTo(centerX - 20, browY);
            ctx.quadraticCurveTo(centerX - 12, browY - 5, centerX - 4, browY);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(centerX + 4, browY);
            ctx.quadraticCurveTo(centerX + 12, browY - 5, centerX + 20, browY);
            ctx.stroke();
        } else if (this.expression === 'sad') {
            // Sad eyebrows (downward curve at ends)
            ctx.beginPath();
            ctx.moveTo(centerX - 20, browY);
            ctx.quadraticCurveTo(centerX - 12, browY + 5, centerX - 4, browY);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(centerX + 4, browY);
            ctx.quadraticCurveTo(centerX + 12, browY + 5, centerX + 20, browY);
            ctx.stroke();
        } else if (this.expression === 'angry') {
            // Angry eyebrows (inward V)
            ctx.beginPath();
            ctx.moveTo(centerX - 20, browY);
            ctx.lineTo(centerX - 12, browY - 8);
            ctx.lineTo(centerX - 4, browY + 4);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(centerX + 20, browY);
            ctx.lineTo(centerX + 12, browY - 8);
            ctx.lineTo(centerX + 4, browY + 4);
            ctx.stroke();
        } else if (this.expression === 'surprised' || this.expression === 'shocked') {
            // Surprised eyebrows (high)
            ctx.beginPath();
            ctx.moveTo(centerX - 20, browY);
            ctx.quadraticCurveTo(centerX - 12, browY - 10, centerX - 4, browY);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(centerX + 4, browY);
            ctx.quadraticCurveTo(centerX + 12, browY - 10, centerX + 20, browY);
            ctx.stroke();
        } else {
            // Neutral eyebrows (slightly curved)
            ctx.beginPath();
            ctx.moveTo(centerX - 20, browY);
            ctx.quadraticCurveTo(centerX - 12, browY + 2, centerX - 4, browY);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(centerX + 4, browY);
            ctx.quadraticCurveTo(centerX + 12, browY + 2, centerX + 20, browY);
            ctx.stroke();
        }
    }
    
    drawHair(ctx, centerX, centerY) {
        // Draw hair with different styles based on character
        ctx.fillStyle = this.style === 'hero' ? '#4a4a4a' : 
                        this.style === 'villain' ? '#1a1a1a' : 
                        this.style === 'alien' ? '#00ff00' : 
                        this.style === 'monster' ? '#8b4513' : '#ff6b81';
        
        // Use a consistent hair style based on character ID (not random per frame)
        let hairStyleIndex = 0;
        for (let i = 0; i < this.id.length; i++) {
            hairStyleIndex += this.id.charCodeAt(i);
        }
        const hairStyles = ['spiky', 'bowl', 'flowing', 'messy', 'bob'];
        const hairStyle = hairStyles[hairStyleIndex % hairStyles.length];
        
        switch (hairStyle) {
            case 'spiky':
                // Spiky hair (static spikes, no animation)
                ctx.beginPath();
                for (let i = 0; i < 8; i++) {
                    const angle = (Math.PI * i) / 7 + Math.PI;
                    const x = centerX + Math.cos(angle) * 30;
                    const y = centerY - 35 + Math.sin(angle) * 15;
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                for (let i = 0; i < 8; i++) {
                    const angle = (Math.PI * i) / 7;
                    const spikeHeight = 20 + (i % 2) * 3;
                    ctx.lineTo(centerX + Math.cos(angle) * 28, centerY - 55 - spikeHeight);
                }
                ctx.closePath();
                ctx.fill();
                break;
                
            case 'bowl':
                // Bowl cut
                ctx.beginPath();
                ctx.arc(centerX, centerY - 45, 32, Math.PI, 0);
                ctx.arc(centerX, centerY - 45, 32, 0, Math.PI);
                ctx.lineTo(centerX + 32, centerY - 35);
                ctx.lineTo(centerX - 32, centerY - 35);
                ctx.closePath();
                ctx.fill();
                // Side bangs
                ctx.beginPath();
                ctx.arc(centerX - 30, centerY - 55, 8, Math.PI, 0);
                ctx.arc(centerX + 30, centerY - 55, 8, Math.PI, 0);
                ctx.fill();
                break;
                
            case 'flowing':
                // Long flowing hair
                ctx.beginPath();
                ctx.moveTo(centerX - 30, centerY - 55);
                ctx.quadraticCurveTo(centerX - 40, centerY - 40, centerX - 35, centerY - 25);
                ctx.lineTo(centerX + 35, centerY - 25);
                ctx.quadraticCurveTo(centerX + 40, centerY - 40, centerX + 30, centerY - 55);
                ctx.quadraticCurveTo(centerX + 45, centerY - 55, centerX + 45, centerY - 30);
                ctx.quadraticCurveTo(centerX, centerY + 20, centerX - 45, centerY - 30);
                ctx.quadraticCurveTo(centerX - 45, centerY - 55, centerX - 30, centerY - 55);
                ctx.fill();
                break;
                
            case 'messy':
                // Messy hair with static random spikes (seeded by character ID)
                const messySeed = this.id.length;
                for (let i = 0; i < 12; i++) {
                    const angle = (Math.PI * i) / 6 + (messySeed * 0.1);
                    const length = 15 + (i % 3) * 5;
                    ctx.beginPath();
                    ctx.moveTo(centerX, centerY - 55);
                    ctx.lineTo(centerX + Math.cos(angle) * 25, centerY - 70 - length);
                    ctx.lineWidth = 4 + (i % 2) * 4;
                    ctx.strokeStyle = ctx.fillStyle;
                    ctx.stroke();
                }
                break;
                
            case 'bob':
                // Short bob cut
                ctx.beginPath();
                ctx.moveTo(centerX - 30, centerY - 55);
                ctx.lineTo(centerX - 35, centerY - 35);
                ctx.lineTo(centerX + 35, centerY - 35);
                ctx.lineTo(centerX + 30, centerY - 55);
                ctx.quadraticCurveTo(centerX, centerY - 70, centerX - 30, centerY - 55);
                ctx.fill();
                // Sidebangs
                ctx.beginPath();
                ctx.moveTo(centerX - 35, centerY - 40);
                ctx.lineTo(centerX - 38, centerY - 25);
                ctx.lineTo(centerX + 38, centerY - 25);
                ctx.lineTo(centerX + 35, centerY - 40);
                ctx.fill();
                break;
        }
    }
    
    drawNameTag(ctx, centerX, centerY) {
        if (!this.name) return;
        
        const fontSize = Math.max(12, Math.min(24, this.width / 4));
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.font = `bold ${fontSize}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        
        // Get text bounds for background
        const textWidth = ctx.measureText(this.name).width;
        const padding = 8;
        const bgX = centerX - textWidth / 2 - padding;
        const bgY = centerY - this.height - 5;
        const bgWidth = textWidth + padding * 2;
        const bgHeight = fontSize + padding;
        
        // Draw background
        ctx.beginPath();
        ctx.roundRect(bgX, bgY, bgWidth, bgHeight, 4);
        ctx.fill();
        ctx.stroke();
        
        // Draw text
        ctx.fillStyle = '#000';
        ctx.fillText(this.name, centerX, bgY + bgHeight - padding / 2);
    }
    
    drawSpeechBubble(ctx, centerX, centerY) {
        const bubbleX = centerX - 50;
        const bubbleY = centerY - 90;
        
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        
        // Bubble background
        ctx.beginPath();
        ctx.roundRect(bubbleX, bubbleY, 100, 30, 8);
        ctx.fill();
        ctx.stroke();
        
        // Speech bubble tail
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - 60);
        ctx.lineTo(centerX - 10, centerY - 55);
        ctx.lineTo(centerX, centerY - 45);
        ctx.fill();
        ctx.stroke();
        
        // Text
        ctx.fillStyle = '#000';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.speechText, centerX, bubbleY + 15);
    }
    
    drawThoughtBubble(ctx, centerX, centerY) {
        const bubbleX = centerX - 45;
        const bubbleY = centerY - 100;
        
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        
        // Thought bubble background
        ctx.beginPath();
        ctx.roundRect(bubbleX, bubbleY, 90, 30, 8);
        ctx.fill();
        ctx.stroke();
        
        // Thought bubble tail (dots)
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#000';
        for (let i = 0; i < 3; i++) {
            const x = centerX - 30 + i * 15;
            const y = centerY - 60 - i * 3;
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        
        // Text
        ctx.fillStyle = '#000';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.thoughtText, centerX, bubbleY + 15);
    }
    
    /**
     * Check if point is inside character bounds
     */
    contains(x, y) {
        return x >= this.bounds.x && x <= this.bounds.x + this.bounds.width &&
               y >= this.bounds.y && y <= this.bounds.y + this.bounds.height;
    }
    
    /**
     * Serialize character data
     */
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
    
    /**
     * Create character from serialized data
     */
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
