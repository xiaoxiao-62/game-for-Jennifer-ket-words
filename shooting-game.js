class ShootingGame {
    constructor() {
        this.score = 0;
        this.coins = parseInt(localStorage.getItem('coins') || '0');
        this.lives = 3;
        this.gameArea = document.getElementById('game-area');
        this.player = document.getElementById('player');
        this.playerX = 50; // 百分比位置
        this.bullets = [];
        this.enemies = [];
        this.currentVerb = null;
        this.questionType = 'past';
        this.correctAnswers = [];
        this.gameRunning = true;
        
        this.initGame();
        this.setupControls();
        this.startGameLoop();
        this.generateQuestion();
    }

    initGame() {
        this.updateDisplay();
        this.player.style.left = this.playerX + '%';
    }

    updateDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('game-coins').textContent = this.coins;
        document.getElementById('lives').textContent = '❤️'.repeat(this.lives);
    }

    generateQuestion() {
        this.currentVerb = KET_IRREGULAR_VERBS[Math.floor(Math.random() * KET_IRREGULAR_VERBS.length)];
        this.questionType = ['past', 'participle', 'base'][Math.floor(Math.random() * 3)];

        let questionText, correctAnswers;
        switch (this.questionType) {
            case 'past':
                questionText = `请击落包含 "${this.currentVerb.base}" 过去式的飞机`;
                correctAnswers = this.currentVerb.pasts;
                break;
            case 'participle':
                questionText = `请击落包含 "${this.currentVerb.base}" 过去分词的飞机`;
                correctAnswers = this.currentVerb.parts;
                break;
            case 'base':
                const forms = [...this.currentVerb.pasts, ...this.currentVerb.parts];
                const randomForm = forms[Math.floor(Math.random() * forms.length)];
                questionText = `请击落包含 "${randomForm}" 原形的飞机`;
                correctAnswers = [this.currentVerb.base];
                break;
        }

        this.correctAnswers = correctAnswers;
        document.getElementById('current-question').textContent = questionText;
    }

    setupControls() {
        document.addEventListener('keydown', (e) => {
            if (!this.gameRunning) return;
            
            switch (e.key) {
                case 'ArrowLeft':
                    this.movePlayer(-5);
                    break;
                case 'ArrowRight':
                    this.movePlayer(5);
                    break;
                case ' ':
                    e.preventDefault();
                    this.shoot();
                    break;
            }
        });

        // 触摸控制
        this.gameArea.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const rect = this.gameArea.getBoundingClientRect();
            const touchX = ((touch.clientX - rect.left) / rect.width) * 100;
            
            if (touchX < this.playerX) {
                this.movePlayer(-10);
            } else {
                this.movePlayer(10);
            }
            this.shoot();
        });
    }

    movePlayer(direction) {
        this.playerX = Math.max(5, Math.min(95, this.playerX + direction));
        this.player.style.left = this.playerX + '%';
    }

    shoot() {
        const bullet = document.createElement('div');
        bullet.className = 'bullet';
        bullet.style.left = this.playerX + '%';
        bullet.style.bottom = '80px';
        this.gameArea.appendChild(bullet);
        
        this.bullets.push({
            element: bullet,
            x: this.playerX,
            y: 80
        });
    }

    createEnemy() {
        // 生成答案选项
        const allOptions = [
            ...this.correctAnswers,
            ...this.getRandomWrongAnswers(3)
        ];
        
        const shuffled = allOptions.sort(() => Math.random() - 0.5);
        const selectedWord = shuffled[Math.floor(Math.random() * shuffled.length)];
        
        const enemy = document.createElement('div');
        enemy.className = 'enemy-plane';
        enemy.textContent = selectedWord;
        enemy.style.left = Math.random() * 80 + 10 + '%';
        enemy.style.top = '-50px';
        enemy.style.animation = 'fall 4s linear forwards';
        
        this.gameArea.appendChild(enemy);
        
        this.enemies.push({
            element: enemy,
            word: selectedWord,
            isCorrect: this.correctAnswers.includes(selectedWord),
            x: parseFloat(enemy.style.left),
            y: -50
        });
    }

    getRandomWrongAnswers(count) {
        const wrongAnswers = [];
        const allWords = [];
        
        KET_IRREGULAR_VERBS.forEach(verb => {
            if (verb.base !== this.currentVerb.base) {
                allWords.push(verb.base, ...verb.pasts, ...verb.parts);
            }
        });
        
        while (wrongAnswers.length < count && allWords.length > 0) {
            const randomIndex = Math.floor(Math.random() * allWords.length);
            const word = allWords.splice(randomIndex, 1)[0];
            if (!wrongAnswers.includes(word)) {
                wrongAnswers.push(word);
            }
        }
        
        return wrongAnswers;
    }

    checkCollisions() {
        this.bullets.forEach((bullet, bulletIndex) => {
            this.enemies.forEach((enemy, enemyIndex) => {
                const bulletRect = bullet.element.getBoundingClientRect();
                const enemyRect = enemy.element.getBoundingClientRect();
                
                if (bulletRect.left < enemyRect.right &&
                    bulletRect.right > enemyRect.left &&
                    bulletRect.top < enemyRect.bottom &&
                    bulletRect.bottom > enemyRect.top) {
                    
                    // 碰撞检测成功
                    this.handleHit(enemy, enemyIndex);
                    this.removeBullet(bulletIndex);
                }
            });
        });

        // 检查敌机是否到达底部
        this.enemies.forEach((enemy, index) => {
            if (enemy.element.getBoundingClientRect().top > this.gameArea.getBoundingClientRect().bottom) {
                if (enemy.isCorrect) {
                    this.lives--;
                    this.updateDisplay();
                    if (this.lives <= 0) {
                        this.gameOver();
                    }
                }
                this.removeEnemy(index);
            }
        });
    }

    handleHit(enemy, enemyIndex) {
        if (enemy.isCorrect) {
            this.score += 10;
            this.coins++;
            this.showFeedback('正确！+10分', 'correct');
            this.generateQuestion(); // 生成新题目
        } else {
            this.score = Math.max(0, this.score - 5);
            this.showFeedback(`错误！正确答案: ${this.correctAnswers.join(', ')}`, 'incorrect');
        }
        
        this.removeEnemy(enemyIndex);
        this.updateDisplay();
        localStorage.setItem('coins', this.coins.toString());
    }

    showFeedback(message, type) {
        const feedback = document.createElement('div');
        feedback.textContent = message;
        feedback.className = `feedback ${type}`;
        feedback.style.cssText = `
            position: fixed;
            top: 20%;
            left: 50%;
            transform: translateX(-50%);
            z-index: 1000;
            padding: 10px 20px;
            border-radius: 10px;
            font-weight: bold;
        `;
        document.body.appendChild(feedback);
        setTimeout(() => feedback.remove(), 2000);
    }

    removeBullet(index) {
        if (this.bullets[index]) {
            this.bullets[index].element.remove();
            this.bullets.splice(index, 1);
        }
    }

    removeEnemy(index) {
        if (this.enemies[index]) {
            this.enemies[index].element.remove();
            this.enemies.splice(index, 1);
        }
    }

    startGameLoop() {
        const gameLoop = () => {
            if (!this.gameRunning) return;
            
            // 更新子弹位置
            this.bullets.forEach((bullet, index) => {
                bullet.y += 5;
                bullet.element.style.bottom = bullet.y + 'px';
                
                if (bullet.y > 600) {
                    this.removeBullet(index);
                }
            });

            // 检查碰撞
            this.checkCollisions();
            
            requestAnimationFrame(gameLoop);
        };
        
        gameLoop();
        
        // 定期生成敌机
        setInterval(() => {
            if (this.gameRunning && this.enemies.length < 3) {
                this.createEnemy();
            }
        }, 2000);
    }

    gameOver() {
        this.gameRunning = false;
        alert(`游戏结束！最终得分: ${this.score}`);
        this.goHome();
    }

    goHome() {
        window.location.href = 'index.html';
    }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new ShootingGame();
});

function goHome() {
    window.location.href = 'index.html';
}