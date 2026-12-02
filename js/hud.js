export class Hud {
  constructor() {
    this.distance = document.querySelector("#distance");
    this.speed = document.querySelector("#speed");
    this.heatFill = document.querySelector("#heatFill");
    this.heatMeter = document.querySelector("#heatMeter");
    this.heatState = document.querySelector("#heatState");
    this.overlay = document.querySelector("#gameOverlay");
    this.startMenuPanel = document.querySelector("#startMenuPanel");
    this.instructionsPanel = document.querySelector("#instructionsPanel");
    this.gameOverPanel = document.querySelector("#gameOverPanel");
    this.gameOverKicker = document.querySelector("#gameOverKicker");
    this.gameOverTitle = document.querySelector("#gameOverTitle");
    this.gameOverCopy = document.querySelector("#gameOverCopy");
  }

  update(bike) {
    this.distance.textContent = String(Math.floor((bike.x - 90) / 10)).padStart(3, "0");
    this.speed.textContent = String(Math.round(bike.velocityX * 12));
    this.heatFill.style.width = `${bike.heat}%`;
    this.heatMeter.setAttribute("aria-valuenow", String(Math.round(bike.heat)));
    this.heatState.textContent = bike.overheated ? "REDLINE" : bike.heat >= 65 ? "HOT" : "COOL";
    this.heatState.classList.toggle("is-hot", bike.heat >= 65 && !bike.overheated);
    this.heatState.classList.toggle("is-overheated", bike.overheated);
    this.heatFill.classList.toggle("is-hot", bike.heat >= 65 && !bike.overheated);
    this.heatFill.classList.toggle("is-overheated", bike.overheated);
  }

  showInstructions() {
    this.startMenuPanel.hidden = true;
    this.instructionsPanel.hidden = false;
    this.gameOverPanel.hidden = true;
  }

  showMenu() {
    this.startMenuPanel.hidden = false;
    this.instructionsPanel.hidden = true;
    this.gameOverPanel.hidden = true;
    this.overlay.classList.remove("is-hidden");
  }

  isInstructionsOpen() {
    return !this.instructionsPanel.hidden;
  }

  showOverlay(mode) {
    const content = {
      crashed: ["RIDE OVER", "Cool down and <span>go again.</span>", "Boost heat locks out thrust at the redline. Ease off sooner and keep the engine in the green."],
      finished: ["TRAIL COMPLETE", "That was a <span>ride.</span>", "You made it to the end of the trail. Ready for another lap?"],
    }[mode];

    this.startMenuPanel.hidden = true;
    this.instructionsPanel.hidden = true;
    this.gameOverPanel.hidden = false;
    this.gameOverKicker.textContent = content[0];
    this.gameOverTitle.innerHTML = content[1];
    this.gameOverCopy.textContent = content[2];
    this.overlay.classList.remove("is-hidden");
  }

  hideOverlay() {
    this.overlay.classList.add("is-hidden");
  }
}
