export class Hud {
  constructor() {
    this.distance = document.querySelector("#distance");
    this.speed = document.querySelector("#speed");
    this.fuelFill = document.querySelector("#fuelFill");
    this.overlay = document.querySelector("#gameOverlay");
    this.kicker = document.querySelector("#overlayKicker");
    this.title = document.querySelector("#overlayTitle");
    this.copy = document.querySelector("#overlayCopy");
    this.buttonLabel = document.querySelector("#startButtonLabel");
  }

  update(bike) {
    this.distance.textContent = String(Math.floor((bike.x - 90) / 10)).padStart(3, "0");
    this.speed.textContent = String(Math.round(bike.velocityX * 12));
    this.fuelFill.style.width = `${bike.fuel}%`;
  }

  showOverlay(mode = "ready") {
    const content = {
      ready: ["YOUR RIDE STARTS HERE", "Ready to <span>launch?</span>", "Clear the rocks, catch some air, and see how far the trail takes you.", "START RIDE"],
      crashed: ["RIDE OVER", "Take another <span>run.</span>", "Every good line takes a few tries. Reset and find your flow.", "TRY AGAIN"],
      finished: ["TRAIL COMPLETE", "That was a <span>ride.</span>", "You made it to the end of the trail. Ready for another lap?", "RIDE AGAIN"],
    }[mode];

    [this.kicker.textContent, this.buttonLabel.textContent] = [content[0], content[3]];
    this.title.innerHTML = content[1];
    this.copy.textContent = content[2];
    this.overlay.classList.remove("is-hidden");
  }

  hideOverlay() {
    this.overlay.classList.add("is-hidden");
  }
}
