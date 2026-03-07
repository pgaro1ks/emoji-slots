const EMOJIS = ['🍎', '🍋', '🍒', '🍇', '🍊', '⭐', '💎', '🔔'];
const SPIN_COST = 10;
const THREE_MATCH_WIN = 50;
const TWO_MATCH_WIN = 20;
const SPIN_DURATION = 2000;
const SPIN_INTERVAL = 100;

class EmojiSlots {
	constructor() {
		this.balance = 100;
		this.isSpinning = false;
		this.reels = [
			document.getElementById('reel1'),
			document.getElementById('reel2'),
			document.getElementById('reel3')
		];
		this.balanceDisplay = document.getElementById('balance');
		this.messageDisplay = document.getElementById('message');
		this.spinButton = document.getElementById('spinBtn');
		this.spinButton.addEventListener('click', () => this.spin());
	}

	getRandomEmoji() {
		return EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
	}

	updateBalance(amount) {
		this.balance += amount;
		this.balanceDisplay.textContent = this.balance;
	}

	showMessage(text, isWin = false) {
		this.messageDisplay.textContent = text;
		this.messageDisplay.className = 'message' + (isWin ? ' win' : '');
	}

	checkWin(results) {
		if (results[0] === results[1] && results[1] === results[2]) {
			return { type: 'three', amount: THREE_MATCH_WIN };
		}
		if (results[0] === results[1] || results[1] === results[2] || results[0] === results[2]) {
			return { type: 'two', amount: TWO_MATCH_WIN };
		}
		return null;
	}

	playCelebration() {
		const container = document.querySelector('.game-container');
		container.classList.add('celebrating');
		setTimeout(() => container.classList.remove('celebrating'), 1500);
	}

	async spin() {
		if (this.isSpinning) return;
		if (this.balance < SPIN_COST) {
			this.showMessage('Not enough coins! Game Over 😢');
			return;
		}

		this.isSpinning = true;
		this.spinButton.disabled = true;
		this.updateBalance(-SPIN_COST);
		this.showMessage('Spinning...');

		const finalResults = [this.getRandomEmoji(), this.getRandomEmoji(), this.getRandomEmoji()];

		const spinPromises = this.reels.map((reel, index) => {
			return new Promise((resolve) => {
				const stopTime = SPIN_DURATION + (index * 300);
				const interval = setInterval(() => {
					reel.textContent = this.getRandomEmoji();
					reel.classList.add('spinning');
				}, SPIN_INTERVAL);

				setTimeout(() => {
					clearInterval(interval);
					reel.textContent = finalResults[index];
					reel.classList.remove('spinning');
					resolve();
				}, stopTime);
			});
		});

		await Promise.all(spinPromises);

		const win = this.checkWin(finalResults);
		if (win) {
			this.updateBalance(win.amount);
			this.playCelebration();
			if (win.type === 'three') {
				this.showMessage(`🎉 JACKPOT! +${win.amount} coins! 🎉`, true);
			} else {
				this.showMessage(`✨ Nice! +${win.amount} coins! ✨`, true);
			}
		} else {
			this.showMessage('No match. Try again!');
		}

		this.isSpinning = false;
		this.spinButton.disabled = false;
	}
}

const game = new EmojiSlots();