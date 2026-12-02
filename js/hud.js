import {
  HEAT_CRITICAL_THRESHOLD,
  HEAT_RECOVERY_THRESHOLD,
  HEAT_WARNING_THRESHOLD,
  MAX_HEAT,
} from "./physics.js";
import { level, PLAYER_START_X } from "./levels.js";

const SCORE_POINTS_PER_METER = 10;
const TIME_WARNING_MS = 10000;
const TIME_CRITICAL_MS = 5000;
const scoreFormatter = new Intl.NumberFormat();

function setTextContent(element, value) {
  if (element.textContent !== value) element.textContent = value;
}

function formatTime(seconds) {
  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const remainder = String(seconds % 60).padStart(2, "0");
  return `${minutes}:${remainder}`;
}

export class Hud {
  constructor() {
    this.score = document.querySelector("#score");
    this.elapsedTime = document.querySelector("#elapsedTime");
    this.timeLabel = document.querySelector("#timeLabel");
    this.timeStat = this.elapsedTime.closest(".hud-stat");
    this.currentLevel = document.querySelector("#currentLevel");
    this.topbarNote = document.querySelector("#topbarNote");
    this.levelEyebrowText = document.querySelector("#levelEyebrowText");
    this.gameSubtitle = document.querySelector("#gameSubtitle");
    this.canvasLevelLabel = document.querySelector("#canvasLevelLabel");
    this.trainingTipLabel = document.querySelector("#trainingTipLabel");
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
    this.lastDisplayedSeconds = -1;
    this.setLevel(level);
  }

  setLevel(nextLevel) {
    document.title = `Rocket Bike G0264 — Level ${nextLevel.number} ${nextLevel.name}`;
    setTextContent(this.currentLevel, `${nextLevel.number} · ${nextLevel.name}`);
    setTextContent(this.topbarNote, `LEVEL ${nextLevel.number} / ${nextLevel.name}`);
    setTextContent(this.levelEyebrowText, `LEVEL ${nextLevel.number} / FIELD TEST`);
    setTextContent(this.timeLabel, nextLevel.timeLimitMs ? "TIME LEFT" : "TIME");
    setTextContent(
      this.gameSubtitle,
      nextLevel.number === 1
        ? "Learn the bursts. Clear the rock. Reach the finish."
        : "Beat the timer. Manage heat. Reach the finish.",
    );
    setTextContent(this.canvasLevelLabel, `LEVEL ${nextLevel.number}`);
    setTextContent(this.trainingTipLabel, `LEVEL ${nextLevel.number} / FIELD TIP`);
  }

  getScore(bike) {
    const distanceMeters = Math.floor(Math.max(0, bike.x - PLAYER_START_X) / 10);
    return distanceMeters * SCORE_POINTS_PER_METER;
  }

  formatElapsedTime(elapsedMs) {
    const elapsedSeconds = Math.floor(Math.max(0, elapsedMs) / 1000);
    return formatTime(elapsedSeconds);
  }

  formatCountdown(remainingMs) {
    const remainingSeconds = Math.ceil(Math.max(0, remainingMs) / 1000);
    return formatTime(remainingSeconds);
  }

  resetRide(bike) {
    this.lastScore = -1;
    this.lastDisplayedSeconds = -1;
    this.setLevel(level);
    this.update(bike);
  }

  setTrainingTip(message) {
    setTextContent(this.trainingTipText, message);
  }

  update(bike, elapsedMs = 0) {
    const score = this.getScore(bike);
    if (score !== this.lastScore) {
      setTextContent(this.score, scoreFormatter.format(score));
      this.lastScore = score;
    }
    const remainingMs = level.timeLimitMs
      ? Math.max(0, level.timeLimitMs - elapsedMs)
      : null;
    const displaySeconds = remainingMs === null
      ? Math.floor(Math.max(0, elapsedMs) / 1000)
      : Math.ceil(remainingMs / 1000);
    if (displaySeconds !== this.lastDisplayedSeconds) {
      setTextContent(
        this.elapsedTime,
        remainingMs === null ? this.formatElapsedTime(elapsedMs) : this.formatCountdown(remainingMs),
      );
      this.lastDisplayedSeconds = displaySeconds;
    }
    this.timeStat.classList.toggle(
      "is-time-warning",
      remainingMs !== null && remainingMs <= TIME_WARNING_MS && remainingMs > TIME_CRITICAL_MS,
    );
    this.timeStat.classList.toggle(
      "is-time-critical",
      remainingMs !== null && remainingMs <= TIME_CRITICAL_MS,
    );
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

  showState(state, completion = null, failureReason = null) {
    const panels = state === "lose" && failureReason === "timeout"
      ? [
        "TIME EXPIRED",
        "Clock <span>ran out.</span>",
        "The Level 2 countdown reached zero before the finish. Time your bursts, manage heat, and try again.",
        "TRY AGAIN",
        "MAIN MENU",
      ]
      : {
        paused: ["PAUSED", "Take a <span>breather.</span>", "The ride is on hold. Resume when you are ready.", "RESUME RIDE", "MAIN MENU"],
        levelComplete: ["LEVEL 1 COMPLETE", "Training <span>cleared.</span>", "", "CONTINUE TO LEVEL 2", "MAIN MENU"],
        win: ["CAMPAIGN COMPLETE", "Trail <span>conquered.</span>", "", "RIDE AGAIN", "MAIN MENU"],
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
    if (completion && (state === "levelComplete" || state === "win")) {
      const score = scoreFormatter.format(completion.score);
      const elapsed = this.formatElapsedTime(completion.elapsedMs);
      const ending = state === "levelComplete"
        ? "Continue when you are ready."
        : "Campaign complete.";
      this.statusCopy.textContent =
        `Level ${completion.levelNumber} · Score ${score} · Time ${elapsed}. ${ending}`;
    } else {
      this.statusCopy.textContent = panels[2];
    }
    this.statusPrimaryLabel.textContent = panels[3];
    this.statusMenuLabel.textContent = panels[4];
  }
}
