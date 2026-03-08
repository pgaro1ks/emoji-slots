// Emoji Slots Game

const EMOJIS = ['🍒', '🍋', '🍊', '🍇', '🔔', '⭐', '💎', '7️⃣'];
const INITIAL_COINS = 100;
const SPIN_COST = 10;

const WINNING_COMBINATIONS = {
    '💎💎💎': 100,
    '7️⃣7️⃣7️⃣': 77,
    '⭐⭐⭐': 50,
    '🔔🔔🔔': 30,
    '🍇🍇🍇': 20,
    '🍊🍊🍊': 15,
    '🍋🍋🍋': 12,
    '🍒🍒🍒': 10,
};

class SlotMachine {
    constructor() {
        this.coins = INITIAL_COINS;
        this.reels = ['❓', '❓', '❓'];
        this.isSpinning = false;
        
        this.initializeDOM();
        this.bindEvents();
        this.updateDisplay();
    }
    
    initializeDOM() {
        this.reelElements = [
            document.getElementById('reel1'),
            document.getElementById('reel2'),
            document.getElementById('reel3')
        ];
        this.coinDisplay = document.getElementById('coin-count');
        this.spinButton = document.getElementById('spin-btn');
        this.messageDisplay = document.getElementById('message');
    }
    
    bindEvents() {
        this.spinButton.addEventListener('click', () => this.spin());
    }
    
    getRandomEmoji() {
        const index = Math.floor(Math.random() * EMOJIS.length);
        return EMOJIS[index];
    }
    
    async spin() {
        if (this.isSpinning) return;
        
        // Fix: Check for sufficient balance before spinning
        if (this.coins < SPIN_COST) {
            this.showMessage('Not enough coins! Game over.', 'error');
            return;
        }
        
        this.isSpinning = true;
        this.coins -= SPIN_COST;
        this.updateDisplay();
        this.clearMessage();
        this.spinButton.disabled = true;
        
        // Animate reels
        await this.animateReels();
        
        // Set final values
        this.reels = [
            this.getRandomEmoji(),
            this.getRandomEmoji(),
            this.getRandomEmoji()
        ];
        
        this.updateReelDisplay();
        
        // Check for wins
        const winAmount = this.checkWin();
        if (winAmount > 0) {
            this.coins += winAmount;
            this.showMessage(`🎉 You won ${winAmount} coins!`, 'win');
            this.celebrateWin();
        } else {
            // Fix: Only show "Try again" if player can still play
            if (this.coins >= SPIN_COST) {
                this.showMessage('No win this time. Try again!', 'info');
            } else {
                this.showMessage('No coins left! Refresh to play again.', 'error');
            }
        }
        
        this.updateDisplay();
        this.isSpinning = false;
        // Fix: Only re-enable button if player has enough coins
        this.spinButton.disabled = this.coins < SPIN_COST;
    }
    
    async animateReels() {
        const spins = 10;
        const delay = 100;
        
        for (let i = 0; i < spins; i++) {
            this.reelElements.forEach(reel => {
                reel.textContent = this.getRandomEmoji();
                reel.classList.add('spinning');
            });
            await this.sleep(delay);
        }
        
        this.reelElements.forEach(reel => {
            reel.classList.remove('spinning');
        });
    }
    
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    checkWin() {
        const combination = this.reels.join('');
        
        // Check for exact matches
        if (WINNING_COMBINATIONS[combination]) {
            return WINNING_COMBINATIONS[combination];
        }
        
        // Fix: Correct two-of-a-kind detection (check all positions)
        const [r1, r2, r3] = this.reels;
        if (r1 === r2 || r2 === r3 || r1 === r3) {
            return 2; // Small win for any two matching
        }
        
        return 0;
    }
    
    updateDisplay() {
        this.coinDisplay.textContent = this.coins;
    }
    
    updateReelDisplay() {
        this.reels.forEach((emoji, index) => {
            this.reelElements[index].textContent = emoji;
        });
    }
    
    showMessage(text, type) {
        this.messageDisplay.textContent = text;
        this.messageDisplay.className = `message ${type}`;
    }
    
    clearMessage() {
        this.messageDisplay.textContent = '';
        this.messageDisplay.className = 'message';
    }
    
    celebrateWin() {
        this.reelElements.forEach(reel => {
            reel.classList.add('winner');
            setTimeout(() => reel.classList.remove('winner'), 1000);
        });
    }
}

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.game = new SlotMachine();
});