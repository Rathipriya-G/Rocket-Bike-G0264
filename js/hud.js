import {
  HEAT_CRITICAL_THRESHOLD,
  HEAT_RECOVERY_THRESHOLD,
  HEAT_WARNING_THRESHOLD,
  MAX_HEAT,
} from "./physics.js";

export class Hud {
  constructor() {
    this.distance = document.querySelector("#distance");
    this.speed = document.querySelector("#speed");
    this.heatFill = document.querySelector("#heatFill");
    this.heatMeter = document.querySelector("#heatMeter");
    this.heatState = document.querySelector("#heatState");
    this.boostButton = document.querySelector("#boostButton");
    this.boostControlLabel = document.querySelector("#boostControlLabel");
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
    const heat = Math.max(0, Math.min(MAX_HEAT, bike.heat));
    const heatPercent = Math.round(heat);
    this.heatFill.style.width = `${heatPercent}%`;
    this.heatMeter.setAttribute("aria-valuenow", String(heatPercent));
    const boosting = bike.boostRemaining > 0;
    const recharging = !boosting && bike.boostCooldown > 0;
    const heatLevel = bike.overheated || heat >= HEAT_CRITICAL_THRESHOLD
      ? "critical"
      : heat >= HEAT_WARNING_THRESHOLD
        ? "warning"
        : "safe";
    const activity = boosting ? "boosting" : recharging ? "recharging" : "";
    this.heatState.textContent = bike.overheated
      ? "OVERHEATED"
      : heatLevel === "critical"
        ? "CRITICAL"
        : heatLevel === "warning"
          ? "WARNING"
          : activity === "boosting"
            ? "BOOSTING"
            : activity === "recharging"
              ? "RECHARGE"
              : "SAFE";
    this.heatMeter.setAttribute(
      "aria-valuetext",
      bike.overheated
        ? `Overheated, ${heatPercent}% heat. Boost locked until heat reaches ${HEAT_RECOVERY_THRESHOLD}% or lower.`
        : `${heatLevel[0].toUpperCase()}${heatLevel.slice(1)}, ${heatPercent}% heat${activity ? `, ${activity}` : ""}.`,
    );
    this.boostButton.disabled = bike.overheated;
    this.boostButton.classList.toggle("is-overheated", bike.overheated);
    this.boostButton.setAttribute(
      "aria-label",
      bike.overheated ? "Rocket boost locked while engine cools" : "Rocket boost",
    );
    this.boostControlLabel.textContent = bike.overheated ? "COOLING" : "BOOST";
    for (const element of [this.heatState, this.heatFill]) {
      element.classList.toggle("is-safe", heatLevel === "safe");
      element.classList.toggle("is-warning", heatLevel === "warning");
      element.classList.toggle("is-critical", heatLevel === "critical");
    }
    this.heatState.classList.toggle("is-boosting", activity === "boosting" && heatLevel === "safe");
    this.heatState.classList.toggle("is-recharging", activity === "recharging" && heatLevel === "safe");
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
