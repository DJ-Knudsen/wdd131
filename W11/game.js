// Local storage example

localStorage.setItem("username", "billybob");

console.log(localStorage.getItem("username"));



// 1. Set up game board/screen, initialize characters
const character = {
    image: new Image(),
    x: 10,
    y: 450,
    velocityY: 0
}

let gravity = 1;

let canvas = document.querySelector("canvas");
canvas.width = 800;
canvas.height = 500;

let context = canvas.getContext("2d");

character.image.src = "ghost.png";
character.image.onload = function() {
    context.drawImage(character.image, character.x, character.y, 50, 50);
}
// Put the image on the canvas and tell it where to be placed

// 2. Game loop
// run the update function every 30 milliseconds
setInterval(update, 30);

function update() {
    // reset game screen
    context.clearRect(0,0, 800, 500);

    // redraw the character to a new position
    // update character position hased on velocityY
    character.velocityY += gravity;
    character.y = Math.min(character.y + character.velocityY, 450);

    context.drawImage(character.image, character.x, character.y, 50, 50);
}
// 3. Helper functions
    // detecting button presses
    document.addEventListener("keydown", (e) => {
        if (e.code == "Space") {
            // then jump
            character.velocityY = -10;
        }
    })
    // detecting collisions