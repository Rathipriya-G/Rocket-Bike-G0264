import {
  HEAT_CRITICAL_THRESHOLD,
  HEAT_RECOVERY_THRESHOLD,
  HEAT_WARNING_THRESHOLD,
  MAX_HEAT,
} from "./physics.js";
import { level, PLAYER_START_X } from "./levels.js";

const SCORE_POINTS_PER_METER = 10;
const scoreFormatter = new Intl.NumberFormat();

function setTextContent(element, value) {
  if (element.textContent !== value) element.textContent = value;
}

export class Hud {
  constructor() {
    this.score = document.querySelector("#score");
    this.elapsedTime = document.querySelector("#elapsedTime");
    this.currentLevel = document.querySelector("#currentLevel");
    this.speed = document.querySelector("#speed");
    this.heatFill = document.querySelector("#heatFill");
    this.heatMeter = document.querySelector("#heatMeter");
    this.heatState = document.querySelector("#heatState");
    this.boostButton = document.querySelector("#boostButton");
    this.boostControlLabel = document.querySelector("#boostControlLabel");
    this.trainingTip = document.querySelector("#trainingTip");
    this.trainingTipText = document.querySelector("#trainingTipText");
    this.overlay = document.querySelector("#gameOverlay");
    this.startMenuPanel = document.querySelector("#startMenuPanel");
    this.instructionsPanel = document.querySelector("#instructionsPanel");
    this.statusPanel = document.querySelector("#statusPanel");
    this.statusKicker = document.querySelector("#statusKicker");
    this.statusTitle = document.querySelector("#statusTitle");
    this.statusCopy = document.querySelector("#statusCopy");
    this.statusPrimaryLabel = document.querySelector("#statusPrimaryLabel");
    this.statusMenuLabel = document.querySelector("#statusMenuLabel");
    this.lastScore = -1;
    this.lastElapsedSeconds = -1;
    setTextContent(this.currentLevel, `${level.number} · ${level.name}`);
  }

  setTrainingTip(message) {
    setTextContent(this.trainingTipText, message);
  }

  update(bike, elapsedMs = 0) {
    const distanceMeters = Math.floor(Math.max(0, bike.x - PLAYER_START_X) / 10);
    const score = distanceMeters * SCORE_POINTS_PER_METER;
    if (score !== this.lastScore) {
      setTextContent(this.score, scoreFormatter.format(score));
      this.lastScore = score;
    }
    const elapsedSeconds = Math.floor(Math.max(0, elapsedMs) / 1000);
    if (elapsedSeconds !== this.lastElapsedSeconds) {
      const minutes = String(Math.floor(elapsedSeconds / 60)).padStart(2, "0");
      const seconds = String(elapsedSeconds % 60).padStart(2, "0");
      setTextContent(this.elapsedTime, `${minutes}:${seconds}`);
      this.lastElapsedSeconds = elapsedSeconds;
    }
    setTextContent(this.speed, String(Math.round(bike.velocityX * 12)));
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
    const heatLabel = bike.overheated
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
    setTextContent(this.heatState, heatLabel);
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
      lose: ["RIDE OVER", "The trail <span>got you.</span>", "A rock hazard ended the ride. Jump earlier to clear it, then try again.", "TRY AGAIN", "MAIN MENU"],
    }[state];

    this.startMenuPanel.hidden = state !== "menu";
    this.instructionsPanel.hidden = true;
    this.statusPanel.hidden = !panels;
    this.trainingTip.hidden = state !== "playing";
    this.overlay.classList.toggle("is-hidden", state === "playing");
    if (!panels) return;

    this.statusKicker.textContent = panels[0];
    this.statusTitle.innerHTML = panels[1];
    this.statusCopy.textContent = panels[2];
    this.statusPrimaryLabel.textContent = panels[3];
    this.statusMenuLabel.textContent = panels[4];
  }
}
