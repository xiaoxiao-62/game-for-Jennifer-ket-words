// 游戏管理器
class GameManager {
    constructor() {
        this.coins = parseInt(localStorage.getItem('coins') || '0');
        this.apples = parseInt(localStorage.getItem('apples') || '0');
        this.updateMainDisplay();
        this.checkUnlocks();
    }

    updateMainDisplay() {
        document.getElementById('coins').textContent = this.coins;
        document.getElementById('apples').textContent = this.apples;
    }

    checkUnlocks() {
        const shootingBtn = document.getElementById('shooting-btn');
        const shootingCard = document.getElementById('shooting-game-card');
        
        if (this.coins >= 20) {
            shootingBtn.disabled = false;
            shootingBtn.textContent = '开始游戏';
            shootingBtn.onclick = () => this.startShootingGame();
            shootingCard.style.opacity = '1';
        } else {
            shootingBtn.disabled = true;
            shootingBtn.textContent = `🔒 需要${20 - this.coins}枚金币解锁`;
            shootingCard.style.opacity = '0.6';
        }
    }

    startShootingGame() {
        window.location.href = 'shooting_game.html';
    }
}

// 全局函数
function startTypingGame() {
    window.location.href = 'typing_game.html';
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    new GameManager();
});

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes bounce {
        0%, 20%, 50%, 80%, 100% { transform: translate(-50%, -50%) translateY(0); }
        40% { transform: translate(-50%, -50%) translateY(-30px); }
        60% { transform: translate(-50%, -50%) translateY(-15px); }
    }
    
    @keyframes fadeInOut {
        0% { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
        50% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        100% { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
    }
    
    .progress-bar {
        width: 100%;
        height: 20px;
        background: #e0e0e0;
        border-radius: 10px;
        overflow: hidden;
        margin: 20px 0;
    }
    
    .progress-fill {
        height: 100%;
        background: linear-gradient(45deg, #4ecdc4, #44a08d);
        width: 0%;
        transition: width 0.3s ease;
    }
    
    .back-btn {
        background: #6c757d;
        color: white;
        border: none;
        padding: 10px 20px;
        border-radius: 15px;
        cursor: pointer;
        margin-top: 20px;
    }
    
    .button-group {
        margin: 20px 0;
    }
    
    .controls {
        text-align: center;
        margin-top: 20px;
        color: white;
    }
`;
document.head.appendChild(style);