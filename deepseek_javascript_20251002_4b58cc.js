class NumberGuessGame {
    constructor() {
        this.secretNumbers = [];
        this.attempts = 0;
        this.maxAttempts = 10;
        this.startTime = 0;
        this.timerInterval = null;
        this.isGameOver = false;
        
        this.initializeElements();
        this.startNewGame();
    }

    initializeElements() {
        this.numInputs = [
            document.getElementById('num1'),
            document.getElementById('num2'),
            document.getElementById('num3')
        ];
        this.guessBtn = document.getElementById('guess-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.attemptsElement = document.getElementById('attempts');
        this.timerElement = document.getElementById('timer');
        this.resultsContainer = document.getElementById('results');

        // Sự kiện
        this.guessBtn.addEventListener('click', () => this.makeGuess());
        this.resetBtn.addEventListener('click', () => this.startNewGame());
        
        // Enter để đoán
        this.numInputs.forEach((input, index) => {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    if (index < 2) {
                        this.numInputs[index + 1].focus();
                    } else {
                        this.makeGuess();
                    }
                }
            });
        });

        // Tự động chuyển ô input
        this.numInputs.forEach((input, index) => {
            input.addEventListener('input', (e) => {
                if (e.target.value.length === 1 && index < 2) {
                    this.numInputs[index + 1].focus();
                }
            });
        });
    }

    generateSecretNumbers() {
        const numbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
        // Xáo trộn mảng
        for (let i = numbers.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
        }
        return numbers.slice(0, 3);
    }

    startNewGame() {
        this.secretNumbers = this.generateSecretNumbers();
        this.attempts = 0;
        this.isGameOver = false;
        this.startTime = Date.now();
        
        this.attemptsElement.textContent = `Lượt: 0/${this.maxAttempts}`;
        this.resultsContainer.innerHTML = '';
        
        this.numInputs.forEach(input => {
            input.value = '';
            input.disabled = false;
        });
        
        this.numInputs[0].focus();
        this.guessBtn.disabled = false;
        
        // Bắt đầu đếm thời gian
        this.startTimer();
        
        console.log('Số bí mật (chỉ để test):', this.secretNumbers);
    }

    startTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        
        this.timerInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
            this.timerElement.textContent = `Thời gian: ${elapsed}s`;
        }, 1000);
    }

    makeGuess() {
        if (this.isGameOver) return;

        const guess = this.numInputs.map(input => parseInt(input.value));
        
        // Kiểm tra input hợp lệ
        if (guess.some(num => isNaN(num) || num < 0 || num > 9)) {
            alert('Vui lòng nhập số từ 0-9 cho cả 3 ô!');
            return;
        }

        // Kiểm tra số trùng nhau
        if (new Set(guess).size !== 3) {
            alert('Các số không được trùng nhau!');
            return;
        }

        this.attempts++;
        this.attemptsElement.textContent = `Lượt: ${this.attempts}/${this.maxAttempts}`;

        // Kiểm tra kết quả
        const result = this.checkGuess(guess);
        this.displayResult(guess, result);

        // Xóa input
        this.numInputs.forEach(input => input.value = '');
        this.numInputs[0].focus();

        // Kiểm tra chiến thắng hoặc thua
        if (result.correctPosition === 3) {
            this.endGame(true);
        } else if (this.attempts >= this.maxAttempts) {
            this.endGame(false);
        }
    }

    checkGuess(guess) {
        let correctPosition = 0;
        let correctNumber = 0;

        // Kiểm tra số đúng vị trí
        for (let i = 0; i < 3; i++) {
            if (guess[i] === this.secretNumbers[i]) {
                correctPosition++;
            }
        }

        // Kiểm tra số đúng nhưng sai vị trí
        for (let i = 0; i < 3; i++) {
            if (this.secretNumbers.includes(guess[i]) && guess[i] !== this.secretNumbers[i]) {
                correctNumber++;
            }
        }

        return { correctPosition, correctNumber };
    }

    displayResult(guess, result) {
        const guessElement = document.createElement('div');
        guessElement.className = 'guess-item';
        
        guessElement.innerHTML = `
            <div class="guess-numbers">${guess.join(' - ')}</div>
            <div class="guess-result">
                ✅ <span class="correct">${result.correctPosition} số đúng vị trí</span> | 
                🔄 <span class="wrong-position">${result.correctNumber} số đúng sai vị trí</span>
            </div>
        `;
        
        this.resultsContainer.prepend(guessElement);
    }

    endGame(isWin) {
        this.isGameOver = true;
        clearInterval(this.timerInterval);

        this.numInputs.forEach(input => input.disabled = true);
        this.guessBtn.disabled = true;

        const message = document.createElement('div');
        message.className = 'win-message';
        
        if (isWin) {
            message.innerHTML = `🎉 CHÚC MỪNG! Bạn đã chiến thắng sau ${this.attempts} lượt!`;
            message.style.background = '#4CAF50';
        } else {
            message.innerHTML = `💀 HẾT LƯỢT! Số đúng là: ${this.secretNumbers.join(' - ')}`;
            message.style.background = '#ff6b6b';
        }
        
        this.resultsContainer.prepend(message);
    }
}

// Khởi tạo game khi trang load
document.addEventListener('DOMContentLoaded', () => {
    new NumberGuessGame();
});