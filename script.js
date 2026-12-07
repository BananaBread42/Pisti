
// =====================================
// PISTI CARD GAME
// =====================================

const suits = ["Hearts", "Diamonds", "Clubs", "Spades"];

const suitCodes = {
    Hearts: "H",
    Diamonds: "D",
    Clubs: "C",
    Spades: "S"
};

const ranks = [
    "2", "3", "4", "5", "6", "7",
    "8", "9", "10", "J", "Q", "K", "A"
];

// Game variables

let deck = [];

let playerHand = [];
let computerHand = [];

let centrePile = [];

let playerCaptured = [];
let computerCaptured = [];

let playerBonus = 0;
let computerBonus = 0;

let currentTurn = "player";
let lastCapturer = null;

let gameFinished = false;
let computerThinking = false;


// =====================================
// START GAME
// =====================================

function startGame() {

    deck = [];

    playerHand = [];
    computerHand = [];

    centrePile = [];

    playerCaptured = [];
    computerCaptured = [];

    playerBonus = 0;
    computerBonus = 0;

    currentTurn = "player";
    lastCapturer = null;

    gameFinished = false;
    computerThinking = false;

    document.getElementById("game-over")
        .classList.add("hidden");

    // Create all 52 cards

    for (let suit of suits) {

        for (let rank of ranks) {

            deck.push({
                rank: rank,
                suit: suit
            });

        }
    }

    // Shuffle deck

    shuffleDeck();

    // Deal four cards to the centre

    for (let i = 0; i < 4; i++) {
        centrePile.push(deck.pop());
    }

    // Deal four cards to each player

    dealHands();

    showMessage("Your turn! Choose a card to play.");

    updateDisplay();
}


// =====================================
// SHUFFLE DECK
// =====================================

function shuffleDeck() {

    for (let i = deck.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [deck[i], deck[j]] = [deck[j], deck[i]];

    }
}


// =====================================
// DEAL CARDS
// =====================================

function dealHands() {

    for (let i = 0; i < 4; i++) {

        if (deck.length > 0) {
            playerHand.push(deck.pop());
        }

        if (deck.length > 0) {
            computerHand.push(deck.pop());
        }

    }
}


// =====================================
// CREATE CARD IMAGE
// =====================================

function createCard(card, clickable = false) {

    const filename =
        `${card.rank}-${suitCodes[card.suit]}.png`;

    const element = document.createElement("div");

    element.className = "card";

    const img = document.createElement("img");

    img.src = `./cards/${filename}`;

    img.alt = `${card.rank} of ${card.suit}`;

    img.onerror = function() {

        console.error("Card image not found:", img.src);

        element.classList.add("missing-card");

        element.textContent = filename;

    };

    element.appendChild(img);

    if (clickable) {

        element.onclick = function() {
            playPlayerCard(card);
        };

    }

    return element;
}


// =====================================
// CREATE CARD BACK
// =====================================

function createCardBack() {

    const element = document.createElement("div");

    element.className = "card";

    const img = document.createElement("img");

    img.src = "./cards/BACK.png";

    img.alt = "Face-down card";

    img.onerror = function() {

        console.error("Card back image not found:", img.src);

        element.classList.add("missing-card");

        element.textContent = "BACK";

    };

    element.appendChild(img);

    return element;
}


// =====================================
// UPDATE DISPLAY
// =====================================

function updateDisplay() {

    const playerArea =
        document.getElementById("player-hand");

    const computerArea =
        document.getElementById("computer-hand");

    const pileArea =
        document.getElementById("centre-pile");

    playerArea.innerHTML = "";
    computerArea.innerHTML = "";
    pileArea.innerHTML = "";

    // Show player's cards

    playerHand.forEach(card => {

        playerArea.appendChild(
            createCard(
                card,
                currentTurn === "player" &&
                !gameFinished &&
                !computerThinking
            )
        );

    });

    // Show computer's cards

    computerHand.forEach(() => {

        computerArea.appendChild(createCardBack());

    });

    // Show the top card in the centre pile

    if (centrePile.length > 0) {

        const topCard =
            centrePile[centrePile.length - 1];

        pileArea.appendChild(createCard(topCard));

    } else {

        pileArea.innerHTML =
            `<p style="color:white">Empty pile</p>`;

    }

    document.getElementById("pile-count").textContent =
        `${centrePile.length} cards in pile`;

    // Update scores

    document.getElementById("player-score").textContent =
        calculateScore(playerCaptured, playerBonus);

    document.getElementById("computer-score").textContent =
        calculateScore(computerCaptured, computerBonus);

    document.getElementById("player-captured").textContent =
        `${playerCaptured.length} cards captured`;

    document.getElementById("computer-captured").textContent =
        `${computerCaptured.length} cards captured`;

    document.getElementById("cards-left").textContent =
        `Cards left: ${deck.length}`;

    // Update turn

    if (gameFinished) {

        document.getElementById("turn").textContent =
            "Game finished";

    } else if (computerThinking) {

        document.getElementById("turn").textContent =
            "Computer thinking...";

    } else if (currentTurn === "player") {

        document.getElementById("turn").textContent =
            "Your turn!";

    } else {

        document.getElementById("turn").textContent =
            "Computer's turn!";

    }
}


// =====================================
// SHOW MESSAGE
// =====================================

function showMessage(message) {

    document.getElementById("message").textContent =
        message;

}


// =====================================
// PLAYER PLAYS A CARD
// =====================================

function playPlayerCard(card) {

    if (
        currentTurn !== "player" ||
        gameFinished ||
        computerThinking
    ) {
        return;
    }

    const index = playerHand.indexOf(card);

    if (index === -1) return;

    // Remove card from player's hand

    playerHand.splice(index, 1);

    // Play card

    playCard(card, "player");

    if (gameFinished) return;

    // Computer's turn

    currentTurn = "computer";

    computerThinking = true;

    updateDisplay();

    setTimeout(() => {

        computerThinking = false;

        computerPlay();

    }, 900);
}


// =====================================
// COMPUTER PLAYS A CARD
// =====================================

function computerPlay() {

    if (gameFinished) return;

    if (computerHand.length === 0) {

        finishTurn();

        return;
    }

    // Choose a random card

    const randomIndex =
        Math.floor(Math.random() * computerHand.length);

    const card =
        computerHand.splice(randomIndex, 1)[0];

    playCard(card, "computer");

    updateDisplay();

    setTimeout(() => {

        finishTurn();

    }, 600);
}


// =====================================
// PLAY CARD AND CAPTURE RULES
// =====================================

function playCard(card, player) {

    // Empty pile

    if (centrePile.length === 0) {

        centrePile.push(card);

        showMessage(
            player === "player"
                ? "You placed a card on the pile."
                : "Computer placed a card on the pile."
        );

        return;
    }

    const topCard =
        centrePile[centrePile.length - 1];

    // Match rank or play a Jack

    const canCapture =
        card.rank === topCard.rank ||
        card.rank === "J";

    if (canCapture) {

        // Check for Pisti

        const isPisti =
            centrePile.length === 1;

        let bonus = 0;

        if (isPisti) {

            if (
                card.rank === "J" &&
                topCard.rank === "J"
            ) {

                bonus = 20;

            } else {

                bonus = 10;

            }

        }

        // Collect cards

        const capturedCards =
            [...centrePile, card];

        if (player === "player") {

            playerCaptured.push(...capturedCards);

            playerBonus += bonus;

        } else {

            computerCaptured.push(...capturedCards);

            computerBonus += bonus;

        }

        // Empty the pile

        centrePile = [];

        // Remember last capturer

        lastCapturer = player;

        // Show message

        if (bonus === 20) {

            showMessage(
                player === "player"
                    ? "JACK PİŞTİ! +20 BONUS POINTS!"
                    : "Computer got JACK PİŞTİ! +20 points!"
            );

        } else if (bonus === 10) {

            showMessage(
                player === "player"
                    ? "PİŞTİ! +10 BONUS POINTS!"
                    : "Computer got PİŞTİ! +10 points!"
            );

        } else {

            showMessage(
                player === "player"
                    ? "You captured the pile!"
                    : "Computer captured the pile!"
            );

        }

    } else {

        // Add card to pile

        centrePile.push(card);

        showMessage(
            player === "player"
                ? "No match! Your card was added to the pile."
                : "Computer added a card to the pile."
        );

    }
}


// =====================================
// FINISH TURN
// =====================================

function finishTurn() {

    if (gameFinished) return;

    // Both players have finished their hands

    if (
        playerHand.length === 0 &&
        computerHand.length === 0
    ) {

        if (deck.length > 0) {

            dealHands();

            currentTurn = "player";

            showMessage("New cards dealt! Your turn.");

            updateDisplay();

            return;
        }

        endGame();

        return;
    }

    // Computer must finish playing its cards

    if (
        playerHand.length === 0 &&
        computerHand.length > 0
    ) {

        currentTurn = "computer";
        computerThinking = true;

        updateDisplay();

        setTimeout(() => {

            computerThinking = false;

            computerPlay();

        }, 800);

        return;
    }

    // Player gets the next turn

    currentTurn = "player";

    updateDisplay();
}


// =====================================
// SCORING
// =====================================

function calculateScore(cards, bonus) {

    let score = bonus;

    for (let card of cards) {

        // Ace = 1 point

        if (card.rank === "A") {
            score += 1;
        }

        // Jack = 1 point

        if (card.rank === "J") {
            score += 1;
        }

        // Two of Clubs = 2 points

        if (
            card.rank === "2" &&
            card.suit === "Clubs"
        ) {
            score += 2;
        }

        // Ten of Diamonds = 3 points

        if (
            card.rank === "10" &&
            card.suit === "Diamonds"
        ) {
            score += 3;
        }

    }

    return score;
}


// =====================================
// END GAME
// =====================================

function endGame() {

    // Give the remaining pile to the last capturer

    if (
        centrePile.length > 0 &&
        lastCapturer !== null
    ) {

        if (lastCapturer === "player") {

            playerCaptured.push(...centrePile);

        } else {

            computerCaptured.push(...centrePile);

        }

        centrePile = [];

    }

    // Calculate scores

    let playerScore =
        calculateScore(playerCaptured, playerBonus);

    let computerScore =
        calculateScore(computerCaptured, computerBonus);

    // Three points for the most captured cards

    if (
        playerCaptured.length >
        computerCaptured.length
    ) {

        playerScore += 3;

    } else if (
        computerCaptured.length >
        playerCaptured.length
    ) {

        computerScore += 3;

    }

    gameFinished = true;

    currentTurn = "finished";
    computerThinking = false;

    updateDisplay();

    // Show winner screen

    const gameOver =
        document.getElementById("game-over");

    const winner =
        document.getElementById("winner");

    const finalScore =
        document.getElementById("final-score");

    gameOver.classList.remove("hidden");

    if (playerScore > computerScore) {

        winner.textContent = "YOU WIN!";

    } else if (computerScore > playerScore) {

        winner.textContent = "COMPUTER WINS!";

    } else {

        winner.textContent = "IT'S A DRAW!";

    }

    finalScore.textContent =
        `You: ${playerScore} points | Computer: ${computerScore} points`;

    showMessage("Game over! Thanks for playing Pisti.");

}


// =====================================
// START THE GAME
// =====================================

startGame();
