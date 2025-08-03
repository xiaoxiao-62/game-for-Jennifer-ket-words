class TypingGame {
    constructor() {
        this.currentLevel = 1;
        this.coins = parseInt(localStorage.getItem('coins') || '0');
        this.streak = 0;
        this.questionCount = 0;
        this.questionsPerLevel = 10;
        this.currentVerb = null;
        this.questionType = 'past'; // 'past' or 'participle'
        this.startTime = Date.now();
        this.gameTime = 0;
        this.wrongAnswers = JSON.parse(localStorage.getItem('wrongAnswers') || '[]');
        
        this.initGame();
        this.startTimer();
        this.checkEyeProtection();
    }

    initGame() {
        this.updateDisplay();
        this.generateQuestion();
    }

    updateDisplay() {
        document.getElementById('level').textContent = this.currentLevel;
        document.getElementById('game-coins').textContent = this.coins;
        document.getElementById('streak').textContent = this.streak;
        document.getElementById('current-level').textContent = this.currentLevel;
        document.getElementById('question-count').textContent = this.questionCount;
        
        const progress = (this.questionCount / this.questionsPerLevel) * 100;
        document.getElementById('progress').style.width = progress + '%';
    }

    generateQuestion() {
        // 优先选择错题
        let verbPool = this.wrongAnswers.length > 0 && Math.random() < 0.3 
            ? this.wrongAnswers 
            : KET_IRREGULAR_VERBS;

        this.currentVerb = verbPool[Math.floor(Math.random() * verbPool.length)];
        
        // 根据关卡决定题型
        if (this.currentLevel === 1) {
            this.questionType = Math.random() < 0.5 ? 'past' : 'participle';
        } else {
            this.questionType = ['past', 'participle', 'base'][Math.floor(Math.random() * 3)];
        }

        this.displayQuestion();
    }

    displayQuestion() {
        const questionTitle = document.getElementById('question-title');
        const baseVerb = document.getElementById('base-verb');
        const inputContainer = document.getElementById('input-container');

        let questionText, displayVerb, answers;

        switch (this.questionType) {
            case 'past':
                questionText = '请写出动词的过去式';
                displayVerb = this.currentVerb.base;
                answers = this.currentVerb.pasts;
                break;
            case 'participle':
                questionText = '请写出动词的过去分词';
                displayVerb = this.currentVerb.base;
                answers = this.currentVerb.parts;
                break;
            case 'base':
                questionText = '请写出动词的原形';
                const forms = [...this.currentVerb.pasts, ...this.currentVerb.parts];
                displayVerb = forms[Math.floor(Math.random() * forms.length)];
                answers = [this.currentVerb.base];
                break;
        }

        questionTitle.textContent = questionText;
        baseVerb.textContent = displayVerb;

        // 创建输入框
        inputContainer.innerHTML = '';
        answers.forEach((_, index) => {
            const input = document.createElement('input');
            input.type = 'text';
            input.className = 'verb-input';
            input.placeholder = `答案${index + 1}`;
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.checkAnswer();
            });
            inputContainer.appendChild(input);
        });

        // 聚焦第一个输入框
        inputContainer.firstChild?.focus();
    }

    checkAnswer() {
        const inputs = document.querySelectorAll('.verb-input');
        const userAnswers = Array.from(inputs).map(input => input.value.trim().toLowerCase());
        
        let correctAnswers;
        switch (this.questionType) {
            case 'past':
                correctAnswers = this.currentVerb.pasts;
                break;
            case 'participle':
                correctAnswers = this.currentVerb.parts;
                break;
            case 'base':
                correctAnswers = [this.currentVerb.base];
                break;
        }

        const isCorrect = userAnswers.every(answer => 
            correctAnswers.some(correct => correct.toLowerCase() === answer)
        ) && userAnswers.filter(a => a).length === correctAnswers.length;

        this.showFeedback(isCorrect, correctAnswers);

        if (isCorrect) {
            this.handleCorrectAnswer();
        } else {
            this.handleWrongAnswer();
        }

        setTimeout(() => {
            this.nextQuestion();
        }, 2000);
    }

    handleCorrectAnswer() {
        this.coins++;
        this.streak++;
        
        // 连续答对3题奖励
        if (this.streak % 3 === 0) {
            this.showBonusAnimation();
        }

        // 每10枚金币兑换苹果
        if (this.coins % 10 === 0) {
            this.showAppleReward();
        }

        // 从错题列表中移除
        this.wrongAnswers = this.wrongAnswers.filter(v => v.base !== this.currentVerb.base);
        
        localStorage.setItem('coins', this.coins.toString());
        localStorage.setItem('wrongAnswers', JSON.stringify(this.wrongAnswers));
    }

    handleWrongAnswer() {
        this.streak = 0;
        
        // 添加到错题列表
        if (!this.wrongAnswers.find(v => v.base === this.currentVerb.base)) {
            this.wrongAnswers.push(this.currentVerb);
            localStorage.setItem('wrongAnswers', JSON.stringify(this.wrongAnswers));
        }
    }

    showFeedback(isCorrect, correctAnswers) {
        const feedback = document.getElementById('feedback');
        feedback.style.display = 'block';
        
        if (isCorrect) {
            feedback.className = 'feedback correct';
            feedback.textContent = '🎉 答对了！+1金币';
        } else {
            feedback.className = 'feedback incorrect';
            feedback.textContent = `❌ 正确答案是: ${correctAnswers.join(', ')}`;
        }
    }

    showBonusAnimation() {
        // 创建奖励动画
        const bonus = document.createElement('div');
        bonus.textContent = '🌟 连对奖励！';
        bonus.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 2em;
            color: gold;
            z-index: 1000;
            animation: bounce 1s ease-out;
        `;
        document.body.appendChild(bonus);
        setTimeout(() => bonus.remove(), 1000);
    }

    showAppleReward() {
        const apples = parseInt(localStorage.getItem('apples') || '0') + 1;
        localStorage.setItem('apples', apples.toString());
        
        const reward = document.createElement('div');
        reward.textContent = '🍎 获得苹果奖励！';
        reward.style.cssText = `
            position: fixed;
            top: 30%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 1.5em;
            color: red;
            z-index: 1000;
            animation: fadeInOut 2s ease-out;
        `;
        document.body.appendChild(reward);
        setTimeout(() => reward.remove(), 2000);
    }

    nextQuestion() {
        this.questionCount++;
        
        if (this.questionCount >= this.questionsPerLevel) {
            this.levelUp();
        } else {
            this.generateQuestion();
        }
        
        this.updateDisplay();
        document.getElementById('feedback').style.display = 'none';
    }

    levelUp() {
        if (this.currentLevel < 3) {
            this.currentLevel++;
            this.questionCount = 0;
            alert(`🎉 恭喜通过第${this.currentLevel - 1}关！进入第${this.currentLevel}关！`);
        } else {
            alert('🏆 恭喜完成所有关卡！');
            this.goHome();
        }
    }

    skipQuestion() {
        this.nextQuestion();
    }

    startTimer() {
        setInterval(() => {
            this.gameTime = Math.floor((Date.now() - this.startTime) / 1000);
            const minutes = Math.floor(this.gameTime / 60);
            const seconds = this.gameTime % 60;
            document.getElementById('timer').textContent = 
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }

    checkEyeProtection() {
        // 15分钟提醒
        setTimeout(() => {
            alert('👁️ 已经学习15分钟了，记得休息一下眼睛哦！');
        }, 15 * 60 * 1000);

        // 20分钟需要密码
        setTimeout(() => {
            const password = prompt('学习时间较长，请输入管理员密码继续：');
            if (password !== 'admin123') {
                alert('密码错误，游戏将结束');
                this.goHome();
            }
        }, 20 * 60 * 1000);

        // 30分钟强制结束
        setTimeout(() => {
            alert('👁️ 为了保护视力，游戏自动结束。请休息后再来学习！');
            this.goHome();
        }, 30 * 60 * 1000);
    }

    goHome() {
        window.location.href = 'index.html';
    }
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    new TypingGame();
});

function checkAnswer() {
    // 由类方法处理
}

function skipQuestion() {
    // 由类方法处理
}

function goHome() {
    window.location.href = 'index.html';
}