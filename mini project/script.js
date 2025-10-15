/**
 * Memory Card Game
 * A classic memory game where players flip cards to find matching pairs
 */

// Game State Management
const gameState = {
    cards: [],
    flippedCards: [],
    matchedPairs: 0,
    moves: 0,
    isProcessing: false,
    timer: 0,
    timerInterval: null,
    gameStarted: false
};

// Card symbols (using emojis for visual appeal)
const cardSymbols = ['🎮', '🎨', '🎭', '🎪', '🎯', '🎲', '🎸', '🎺'];

// DOM Elements
const gameBoard = document.getElementById('game-board');
const restartBtn = document.getElementById('restart-btn');
const movesDisplay = document.getElementById('moves');
const timerDisplay = document.getElementById('timer');
const victoryModal = document.getElementById('victory-modal');
const playAgainBtn = document.getElementById('play-again-btn');
const finalMovesDisplay = document.getElementById('final-moves');
const finalTimeDisplay = document.getElementById('final-time');

/**
 * Initialize the game
 */
function initGame() {
    resetGameState();
    createCards();
    shuffleCards();
    renderCards();
}

/**
 * Reset game state to initial values
 */
function resetGameState() {
    gameState.cards = [];
    gameState.flippedCards = [];
    gameState.matchedPairs = 0;
    gameState.moves = 0;
    gameState.isProcessing = false;
    gameState.timer = 0;
    gameState.gameStarted = false;
    
    // Clear timer
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }
    
    // Update displays
    movesDisplay.textContent = '0';
    timerDisplay.textContent = '0s';
    
    // Hide modal
    victoryModal.classList.add('hidden');
}

/**
 * Create card objects with matching pairs
 */
function createCards() {
    const cards = [];
    
    // Create pairs of cards
    cardSymbols.forEach((symbol, index) => {
        cards.push({
            id: index * 2,
            symbol: symbol,
            isFlipped: false,
            isMatched: false
        });
        cards.push({
            id: index * 2 + 1,
            symbol: symbol,
            isFlipped: false,
            isMatched: false
        });
    });
    
    gameState.cards = cards;
}

/**
 * Shuffle cards using Fisher-Yates algorithm
 */
function shuffleCards() {
    const cards = gameState.cards;
    
    for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
    }
}

/**
 * Render cards to the game board
 */
function renderCards() {
    gameBoard.innerHTML = '';
    
    gameState.cards.forEach((card, index) => {
        const cardElement = createCardElement(card, index);
        gameBoard.appendChild(cardElement);
    });
}

/**
 * Create a card DOM element
 * @param {Object} card - Card data object
 * @param {number} index - Card index in the array
 * @returns {HTMLElement} Card element
 */
function createCardElement(card, index) {
    const cardDiv = document.createElement('div');
    cardDiv.className = 'card';
    cardDiv.dataset.index = index;
    
    // Card back (hidden side)
    const cardBack = document.createElement('div');
    cardBack.className = 'card-face card-back';
    cardBack.textContent = '❓';
    
    // Card front (symbol side)
    const cardFront = document.createElement('div');
    cardFront.className = 'card-face card-front';
    cardFront.textContent = card.symbol;
    
    cardDiv.appendChild(cardBack);
    cardDiv.appendChild(cardFront);
    
    // Add click event listener
    cardDiv.addEventListener('click', () => handleCardClick(index));
    
    return cardDiv;
}

/**
 * Handle card click event
 * @param {number} index - Index of clicked card
 */
function handleCardClick(index) {
    // Start timer on first click
    if (!gameState.gameStarted) {
        startTimer();
        gameState.gameStarted = true;
    }
    
    const card = gameState.cards[index];
    
    // Prevent interaction in these cases:
    // - Already processing two flipped cards
    // - Card is already flipped
    // - Card is already matched
    if (gameState.isProcessing || card.isFlipped || card.isMatched) {
        return;
    }
    
    // Flip the card
    flipCard(index);
    
    // Add to flipped cards array
    gameState.flippedCards.push(index);
    
    // Check if two cards are flipped
    if (gameState.flippedCards.length === 2) {
        gameState.isProcessing = true;
        gameState.moves++;
        updateMovesDisplay();
        
        // Check for match after a short delay
        setTimeout(checkForMatch, 800);
    }
}

/**
 * Flip a card (add flipped class)
 * @param {number} index - Index of card to flip
 */
function flipCard(index) {
    const card = gameState.cards[index];
    card.isFlipped = true;
    
    const cardElement = gameBoard.children[index];
    cardElement.classList.add('flipped');
}

/**
 * Unflip a card (remove flipped class)
 * @param {number} index - Index of card to unflip
 */
function unflipCard(index) {
    const card = gameState.cards[index];
    card.isFlipped = false;
    
    const cardElement = gameBoard.children[index];
    cardElement.classList.remove('flipped');
}

/**
 * Check if two flipped cards match
 */
function checkForMatch() {
    const [index1, index2] = gameState.flippedCards;
    const card1 = gameState.cards[index1];
    const card2 = gameState.cards[index2];
    
    if (card1.symbol === card2.symbol) {
        // Cards match!
        handleMatch(index1, index2);
    } else {
        // Cards don't match
        handleMismatch(index1, index2);
    }
    
    // Clear flipped cards array
    gameState.flippedCards = [];
    gameState.isProcessing = false;
}

/**
 * Handle matched cards
 * @param {number} index1 - First card index
 * @param {number} index2 - Second card index
 */
function handleMatch(index1, index2) {
    // Mark cards as matched
    gameState.cards[index1].isMatched = true;
    gameState.cards[index2].isMatched = true;
    
    // Add matched class for animation
    const card1Element = gameBoard.children[index1];
    const card2Element = gameBoard.children[index2];
    card1Element.classList.add('matched');
    card2Element.classList.add('matched');
    
    // Increment matched pairs
    gameState.matchedPairs++;
    
    // Check if game is won
    if (gameState.matchedPairs === cardSymbols.length) {
        setTimeout(handleVictory, 500);
    }
}

/**
 * Handle mismatched cards
 * @param {number} index1 - First card index
 * @param {number} index2 - Second card index
 */
function handleMismatch(index1, index2) {
    // Flip cards back
    unflipCard(index1);
    unflipCard(index2);
}

/**
 * Update moves display
 */
function updateMovesDisplay() {
    movesDisplay.textContent = gameState.moves;
}

/**
 * Start game timer
 */
function startTimer() {
    gameState.timerInterval = setInterval(() => {
        gameState.timer++;
        timerDisplay.textContent = `${gameState.timer}s`;
    }, 1000);
}

/**
 * Stop game timer
 */
function stopTimer() {
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }
}

/**
 * Handle game victory
 */
function handleVictory() {
    stopTimer();
    
    // Update final stats
    finalMovesDisplay.textContent = gameState.moves;
    finalTimeDisplay.textContent = `${gameState.timer}s`;
    
    // Show victory modal
    victoryModal.classList.remove('hidden');
}

/**
 * Restart the game
 */
function restartGame() {
    initGame();
}

// Event Listeners
restartBtn.addEventListener('click', restartGame);
playAgainBtn.addEventListener('click', restartGame);

// Initialize game on page load
document.addEventListener('DOMContentLoaded', initGame);