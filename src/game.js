// Emoji Slots Game

const EMOJIS = ['🍒', '🍋', '🍊', '🍇', '🔔', '⭐', '💎', '7️⃣'];
const SPIN_COST = 10;
const INITIAL_BALANCE = 100;

const PAYOUTS = {
    '💎💎💎': 100,
    '7️⃣7️⃣7️⃣': 75,
    '⭐⭐⭐': 50,
    '🔔🔔🔔': 30,
    '🍇🍇🍇': 20,
    '🍊🍊🍊': 15,
    '🍋🍋🍋': 10,
    '🍒🍒🍒': 10,
};

class EmojiSlots {
    constructor() {
        this.balance = INITIAL_BALANCE;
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
        this.balanceElement = document.getElementById('balance');
        this.messageElement = document.getElementById('message');
        this.spinButton = document.getElementById('spin-btn');
        this.resultContainer = document.querySelector('.slot-machine');
    }

    bindEvents() {
        this.spinButton.addEventListener('click', () => this.spin());
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && !this.isSpinning) {
                e.preventDefault();
                this.spin();
            }
        });
    }

    getRandomEmoji() {
        return EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    }

    async spin() {
        // Fix: Check balance before allowing spin
        if (this.balance < SPIN_COST) {
            this.showMessage('Not enough coins! Game over. 😢', 'lose');
            this.spinButton.disabled = true;
            return;
        }

        if (this.isSpinning) return;

        this.isSpinning = true;
        this.spinButton.disabled = true;
        this.balance -= SPIN_COST;
        this.updateDisplay();
        this.clearMessage();
        this.resultContainer.classList.remove('winner');

        // Animate reels
        await this.animateReels();

        // Check for win
        const result = this.checkWin();
        
        if (result.win) {
            this.balance += result.payout;
            this.updateDisplay();
            this.showMessage(`🎉 ${result.message} +${result.payout} coins!`, 'win');
            this.celebrateWin();
        } else if (this.hasTwoMatching()) {
            this.showMessage('So close! Two matching symbols!', 'close');
        } else {
            this.showMessage('Try again!', 'lose');
        }

        this.isSpinning = false;
        // Fix: Only re-enable button if player has enough balance
        this.spinButton.disabled = this.balance < SPIN_COST;
        
        if (this.balance < SPIN_COST) {
            this.showMessage('Not enough coins! Refresh to play again.', 'lose');
        }
    }

    async animateReels() {
        const spinDurations = [1000, 1500, 2000];
        const promises = this.reelElements.map((reel, index) => {
            return this.animateSingleReel(reel, index, spinDurations[index]);
        });
        await Promise.all(promises);
    }

    animateSingleReel(reelElement, reelIndex, duration) {
        return new Promise((resolve) => {
            const startTime = Date.now();
            const interval = 50;

            const animate = () => {
                const elapsed = Date.now() - startTime;
                reelElement.textContent = this.getRandomEmoji();
                reelElement.classList.add('spinning');

                if (elapsed < duration) {
                    setTimeout(animate, interval);
                } else {
                    this.reels[reelIndex] = this.getRandomEmoji();
                    reelElement.textContent = this.reels[reelIndex];
                    reelElement.classList.remove('spinning');
                    resolve();
                }
            };

            animate();
        });
    }

    checkWin() {
        const combination = this.reels.join('');
        
        // Fix: Check exact combination instead of using includes
        if (PAYOUTS.hasOwnProperty(combination)) {
            return {
                win: true,
                payout: PAYOUTS[combination],
                message: `${this.reels[0]} ${this.reels[1]} ${this.reels[2]} - JACKPOT!`
            };
        }

        return { win: false, payout: 0 };
    }

    hasTwoMatching() {
        // Fix: Properly check for exactly two matching symbols
        const [a, b, c] = this.reels;
        return (a === b && b !== c) || (b === c && a !== b) || (a === c && a !== b);
    }

    celebrateWin() {
        this.resultContainer.classList.add('winner');
        this.createConfetti();
    }

    createConfetti() {
        const confettiContainer = document.getElementById('confetti');
        confettiContainer.innerHTML = '';
        
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti-piece';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.animationDelay = Math.random() * 2 + 's';
            confetti.style.backgroundColor = `hsl(${Math.random() * 360}, 80%, 60%)`;
            confettiContainer.appendChild(confetti);
        }

        setTimeout(() => {
            confettiContainer.innerHTML = '';
        }, 3000);
    }

    updateDisplay() {
        this.balanceElement.textContent = this.balance;
        this.reelElements.forEach((reel, index) => {
            reel.textContent = this.reels[index];
        });
    }

    showMessage(text, type) {
        this.messageElement.textContent = text;
        this.messageElement.className = `message ${type}`;
    }

    clearMessage() {
        this.messageElement.textContent = '';
        this.messageElement.className = 'message';
    }
}

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.game = new EmojiSlots();
});