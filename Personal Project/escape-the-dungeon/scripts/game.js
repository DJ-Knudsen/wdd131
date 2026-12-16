const player = {
  hp: 10,
  maxHp: 10,
  inventory: [],
  roomsVisited: 0
};

const scenes = {
  entrance: {
    title: "The Collapsed Gate",
    text: "Rubble blocks the way you came in. A single torch flickers on the wall beside a staircase that spirals down into darkness.",
    image: "images/gate.svg",
    alt: "A crumbling stone archway lit by a single torch",
    choices: [
      { text: "Take the torch and descend the stairs", next: "hall", gives: "torch" },
      { text: "Descend the stairs in the dark", next: "pit" }
    ]
  },
  pit: {
    title: "A Bad Step",
    text: "Without any light, you miss a broken step and tumble into a shallow pit full of sharp stones.",
    image: "images/pit.svg",
    alt: "A dark pit with jagged rocks at the bottom",
    damage: 3,
    choices: [
      { text: "Climb out and go back up", next: "entrance" }
    ]
  },
  hall: {
    title: "The Great Hall",
    text: "Broken pillars line a long hall. A fallen guard rests against the wall, a rickety bridge leads north, a black tunnel opens to the east, and a heavy iron door stands at the far end.",
    image: "images/hall.svg",
    alt: "A long stone hall with broken pillars and an iron door at the far end",
    choices: [
      { text: "Search the fallen guard", next: "guard" },
      { text: "Cross the bridge to the north", next: "bridge" },
      { text: "Explore the black tunnel", next: "tunnel", requires: "torch" },
      { text: "Unlock the iron door", next: "vault", requires: "key" }
    ]
  },
  guard: {
    title: "The Fallen Guard",
    text: "The guard has been dead a long time. A rusted iron key still hangs from his belt.",
    image: "images/hall.svg",
    alt: "A long stone hall with broken pillars and an iron door at the far end",
    choices: [
      { text: "Take the key", next: "hall", gives: "key" },
      { text: "Leave him in peace", next: "hall" }
    ]
  },
  tunnel: {
    title: "The Black Tunnel",
    text: "Your torchlight reveals carvings on the walls. They show a shadowy wraith shrinking away from a glowing silver charm. The tunnel ends in a dead end.",
    image: "images/hall.svg",
    alt: "A long stone hall with broken pillars and an iron door at the far end",
    choices: [
      { text: "Return to the great hall", next: "hall" }
    ]
  },
  bridge: {
    title: "The Rickety Bridge",
    text: "A narrow rope bridge sways over a deep chasm. Some of the planks are missing.",
    image: "images/pit.svg",
    alt: "A broken rope bridge over a dark chasm",
    choices: [
      { text: "Cross slowly and carefully", next: "library" },
      { text: "Run across as fast as you can", next: "fall" },
      { text: "Go back to the great hall", next: "hall" }
    ]
  },
  fall: {
    title: "The Plank Snaps",
    text: "A plank breaks under your feet. You slam into a ledge below the bridge, battered but alive.",
    image: "images/pit.svg",
    alt: "A broken rope bridge over a dark chasm",
    damage: 4,
    choices: [
      { text: "Climb the ledge to the other side", next: "library" }
    ]
  },
  library: {
    title: "The Forgotten Library",
    text: "Dusty shelves tower over you. On a stone pedestal, a silver amulet glows softly. Something large shifts in the webs above.",
    image: "images/library.svg",
    alt: "Tall bookshelves around a pedestal holding a glowing amulet",
    choices: [
      { text: "Take the silver amulet", next: "bridge", gives: "amulet" },
      { text: "Climb the shelves to see what is moving", next: "spider" },
      { text: "Head back across the bridge", next: "bridge" }
    ]
  },
  spider: {
    title: "The Spider's Nest",
    text: "A giant spider lunges from the webs and bites your arm before you scramble down the shelves.",
    image: "images/library.svg",
    alt: "Tall bookshelves covered in thick spider webs",
    damage: 5,
    choices: [
      { text: "Get away from the shelves", next: "library" }
    ]
  },
  vault: {
    title: "The Iron Vault",
    text: "The key turns with a groan. Beyond the door, daylight leaks through a crack in the far wall, but a wraith rises between you and the exit, its red eyes burning.",
    image: "images/vault.svg",
    alt: "A ghostly wraith with glowing red eyes guarding a treasure room",
    choices: [
      { text: "Hold up the silver amulet", next: "escape", requires: "amulet" },
      { text: "Fight the wraith with your bare hands", next: "wraith" },
      { text: "Flee back to the great hall", next: "hall" }
    ]
  },
  escape: {
    isEnding: "win",
    text: "The amulet blazes with light and the wraith shrieks as it fades away. You squeeze through the crack in the wall and climb into the warm sunlight."
  },
  wraith: {
    isEnding: "lose",
    text: "Your fists pass straight through the wraith. Its cold grip closes around you, and the keep claims another lost soul."
  }
};

const startScreen = document.querySelector("#start-screen");
const gameScreen = document.querySelector("#game-screen");
const endingScreen = document.querySelector("#ending-screen");
const sceneTitle = document.querySelector("#scene-title");
const sceneText = document.querySelector("#scene-text");
const sceneImage = document.querySelector("#scene-image");
const message = document.querySelector("#message");
const choicesContainer = document.querySelector("#choices");
const hpDisplay = document.querySelector("#hp");
const bagDisplay = document.querySelector("#bag");
const endingTitle = document.querySelector("#ending-title");
const endingText = document.querySelector("#ending-text");
const endingImage = document.querySelector("#ending-image");
const summary = document.querySelector("#summary");
const startButton = document.querySelector("#start-btn");
const restartButton = document.querySelector("#restart-btn");
const playAgainButton = document.querySelector("#play-again-btn");

function startGame() {
  player.hp = player.maxHp;
  player.inventory = [];
  player.roomsVisited = 0;
  message.textContent = "";
  startScreen.hidden = true;
  endingScreen.hidden = true;
  gameScreen.hidden = false;
  renderScene("entrance");
}

function renderScene(sceneId) {
  const scene = scenes[sceneId];
  player.roomsVisited++;
  applyEffects(scene);

  if (player.hp <= 0) {
    showEnding("lose", "Your wounds are too deep to go on. You sink to the cold stone floor as the torchlight fades.");
    return;
  }

  if (scene.isEnding) {
    showEnding(scene.isEnding, scene.text);
    return;
  }

  sceneTitle.textContent = scene.title;
  sceneText.textContent = scene.text;
  sceneImage.src = scene.image;
  sceneImage.alt = scene.alt;
  buildChoices(scene.choices);
  updateStats();
  sceneTitle.focus();
}

function applyEffects(scene) {
  if (scene.damage) {
    player.hp -= scene.damage;
    message.textContent = `You took ${scene.damage} damage!`;
  }
}

function buildChoices(choices) {
  choicesContainer.innerHTML = "";

  const available = choices.filter(choice => !choice.requires || player.inventory.includes(choice.requires));

  available.forEach(choice => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice";
    button.textContent = choice.text;
    button.addEventListener("click", () => handleChoice(choice));
    choicesContainer.appendChild(button);
  });
}

function handleChoice(choice) {
  message.textContent = "";

  if (choice.gives && !player.inventory.includes(choice.gives)) {
    player.inventory.push(choice.gives);
    message.textContent = `You picked up the ${choice.gives}!`;
  }

  renderScene(choice.next);
}

function updateStats() {
  hpDisplay.textContent = `HP: ${player.hp} / ${player.maxHp}`;

  if (player.inventory.length === 0) {
    bagDisplay.textContent = "Bag: empty";
  } else {
    const items = player.inventory.map(item => item.charAt(0).toUpperCase() + item.slice(1));
    bagDisplay.textContent = `Bag: ${items.join(", ")}`;
  }
}

function showEnding(result, text) {
  gameScreen.hidden = true;
  endingScreen.hidden = false;

  if (result === "win") {
    endingTitle.textContent = "You Escaped!";
    endingImage.src = "images/escape.svg";
    endingImage.alt = "Sunlight pouring into the mouth of a stone tunnel";
  } else {
    endingTitle.textContent = "You Have Fallen";
    endingImage.src = "images/defeat.svg";
    endingImage.alt = "A broken sword and shield lying on a dark dungeon floor";
  }

  const hpLeft = Math.max(player.hp, 0);
  endingText.textContent = text;
  summary.textContent = `HP left: ${hpLeft} / ${player.maxHp} | Items found: ${player.inventory.length} | Rooms visited: ${player.roomsVisited}`;
  endingTitle.focus();
}

function setFooterDates() {
  document.querySelector("#year").textContent = new Date().getFullYear();
}

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", startGame);
playAgainButton.addEventListener("click", startGame);

setFooterDates();
