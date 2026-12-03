// 1. STARTING GAME DATA (State & Symbols)
const symbols = ["🍒", "🍋", "🔔", "💎", "7️⃣"];
let credits = 100;
const bet = 5;

// 2. GRAB HTML ELEMENTS BY THEIR ID
const creditsDisplay = document.getElementById("credits");
const reel1 = document.getElementById("reel1");
const reel2 = document.getElementById("reel2");
const reel3 = document.getElementById("reel3");
const messageDisplay = document.getElementById("message");
const spinBtn = document.getElementById("spin-btn");
const resetBtn = document.getElementById("reset-btn");

// 3. HELPER FUNCTION: Pick one random symbol from our array
function getRandomSymbol(symbolList) {
  const randomIndex = Math.floor(Math.random() * symbolList.length);
  return symbolList[randomIndex];
}

// 4. HELPER FUNCTION: Check the 3 symbols and calculate winnings
function calculatePayout(s1, s2, s3, currentBet) {
  if (s1 === "7️⃣" && s2 === "7️⃣" && s3 === "7️⃣") {
    return currentBet * 20; // Jackpot: 100 credits!
  } else if (s1 === "💎" && s2 === "💎" && s3 === "💎") {
    return currentBet * 10; // Diamond match: 50 credits!
  } else if (s1 === s2 && s2 === s3) {
    return currentBet * 5;  // Any other 3-of-a-kind: 25 credits!
  } else if (s1 === s2 || s2 === s3 || s1 === s3) {
    return currentBet * 2;  // Any 2 matching symbols: 10 credits!
  } else {
    return 0;               // No match
  }
}

// 5. MAIN FUNCTION: Run one full spin when the SPIN button is clicked
function spinReels() {
  if (credits < bet) {
    messageDisplay.textContent = "Out of credits! Click Reset Credits.";
    return;
  }

  // Subtract the bet and update the screen
  credits = credits - bet;

  // Pick 3 random symbols by passing our 'symbols' array into getRandomSymbol()
  const pick1 = getRandomSymbol(symbols);
  const pick2 = getRandomSymbol(symbols);
  const pick3 = getRandomSymbol(symbols);

  // Put the 3 new emojis into the 3 reel boxes on screen
  reel1.textContent = pick1;
  reel2.textContent = pick2;
  reel3.textContent = pick3;

  // Pass the 3 symbols and the bet into calculatePayout()
  const winnings = calculatePayout(pick1, pick2, pick3, bet);

  if (winnings > 0) {
    credits = credits + winnings;
    messageDisplay.textContent = "You won " + winnings + " credits!";
  } else {
    messageDisplay.textContent = "No match. Try again!";
  }

  creditsDisplay.textContent = credits;
}

// 6. RESET FUNCTION: Restore credits back to 100
function resetGame() {
  credits = 100;
  creditsDisplay.textContent = credits;
  messageDisplay.textContent = "Credits reset! Press SPIN to play.";
}

// 7. CONNECT BUTTON CLICKS TO OUR FUNCTIONS
spinBtn.addEventListener("click", spinReels);
resetBtn.addEventListener("click", resetGame);
