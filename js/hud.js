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
    this.statusPanel = document.querySelector("#statusPanel");
    this.statusKicker = document.querySelector("#statusKicker");
    this.statusTitle = document.querySelector("#statusTitle");
    this.statusCopy = document.querySelector("#statusCopy");
    this.statusPrimaryLabel = document.querySelector("#statusPrimaryLabel");
    this.statusMenuLabel = document.querySelector("#statusMenuLabel");
  }

  update(bike) {
    this.distance.textContent = String(Math.floor((bike.x - 90) / 10)).padStart(3, "0");
    this.speed.textContent = String(Math.round(bike.velocityX * 12));
    this.heatFill.style.width = `${bike.heat}%`;
    this.heatMeter.setAttribute("aria-valuenow", String(Math.round(bike.heat)));
    const boosting = bike.boostRemaining > 0;
    const recharging = !boosting && bike.boostCooldown > 0;
    if (bike.overheated) this.heatState.textContent = "REDLINE";
    else if (boosting) this.heatState.textContent = "BOOSTING";
    else if (recharging) this.heatState.textContent = "RECHARGE";
    else this.heatState.textContent = bike.heat >= 65 ? "HOT" : "COOL";
    this.heatState.classList.toggle("is-hot", bike.heat >= 65 && !bike.overheated);
    this.heatState.classList.toggle("is-overheated", bike.overheated);
    this.heatState.classList.toggle("is-boosting", boosting && !bike.overheated);
    this.heatState.classList.toggle("is-recharging", recharging && !bike.overheated);
    this.heatFill.classList.toggle("is-hot", bike.heat >= 65 && !bike.overheated);
    this.heatFill.classList.toggle("is-overheated", bike.overheated);
  }

  showInstructions() {
    this.startMenuPanel.hidden = true;
    this.instructionsPanel.hidden = false;
    this.statusPanel.hidden = true;
  }

  showMenu() {
    this.showState("menu");
  }

  isInstructionsOpen() {
    return !this.instructionsPanel.hidden;
  }

  showState(state) {
    const panels = {
      paused: ["PAUSED", "Take a <span>breather.</span>", "The ride is on hold. Resume when you are ready.", "RESUME RIDE", "MAIN MENU"],
      levelComplete: ["LEVEL COMPLETE", "Trail <span>cleared.</span>", "One more step to see your final result.", "VIEW RESULTS", "MAIN MENU"],
      win: ["YOU WIN", "Trail <span>conquered.</span>", "You made it through Rocket Bike G0264.", "RIDE AGAIN", "MAIN MENU"],
      lose: ["RIDE OVER", "Cool down and <span>go again.</span>", "Boost heat locks out thrust at the redline. Ease off sooner and keep the engine in the green.", "TRY AGAIN", "MAIN MENU"],
    }[state];

    this.startMenuPanel.hidden = state !== "menu";
    this.instructionsPanel.hidden = true;
    this.statusPanel.hidden = !panels;
    this.overlay.classList.toggle("is-hidden", state === "playing");
    if (!panels) return;

    this.statusKicker.textContent = panels[0];
    this.statusTitle.innerHTML = panels[1];
    this.statusCopy.textContent = panels[2];
    this.statusPrimaryLabel.textContent = panels[3];
    this.statusMenuLabel.textContent = panels[4];
  }
}
