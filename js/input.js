const keyMap = {
  ArrowUp: "throttle",
  KeyW: "throttle",
  ArrowDown: "brake",
  KeyS: "brake",
  Space: "jump",
};

export class Input {
  constructor() {
    this.keys = new Set();
    this.pointerActions = new Set();
    this.jumpQueued = false;
    this.controls = {
      throttle: document.querySelector("#throttleButton"),
      brake: document.querySelector("#brakeButton"),
      jump: document.querySelector("#jumpButton"),
    };

    window.addEventListener("keydown", (event) => {
      if (event.code === "Enter") {
        if (!(event.target instanceof HTMLButtonElement)) this.onStart?.();
        return;
      }
      if (keyMap[event.code]) {
        event.preventDefault();
        if (event.code === "Space" && !this.keys.has(event.code)) this.jumpQueued = true;
        this.keys.add(event.code);
        this.updateButtons();
      }
    });

    window.addEventListener("keyup", (event) => {
      this.keys.delete(event.code);
      this.updateButtons();
    });

    window.addEventListener("blur", () => {
      this.keys.clear();
      this.pointerActions.clear();
      this.updateButtons();
    });

    Object.entries(this.controls).forEach(([action, button]) => {
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        this.pointerActions.add(action);
        if (action === "jump") this.jumpQueued = true;
        this.updateButtons();
      });
      const release = () => {
        this.pointerActions.delete(action);
        this.updateButtons();
      };
      button.addEventListener("pointerup", release);
      button.addEventListener("pointercancel", release);
      button.addEventListener("lostpointercapture", release);
    });
  }

  read() {
    const pressed = (action) => this.pointerActions.has(action)
      || [...this.keys].some((code) => keyMap[code] === action);
    const input = {
      throttle: pressed("throttle"),
      brake: pressed("brake"),
      jump: this.jumpQueued,
    };
    this.jumpQueued = false;
    this.updateButtons();
    return input;
  }

  updateButtons() {
    Object.entries(this.controls).forEach(([action, button]) => {
      const active = this.pointerActions.has(action)
        || [...this.keys].some((code) => keyMap[code] === action);
      button.classList.toggle("is-pressed", active);
    });
  }
}
