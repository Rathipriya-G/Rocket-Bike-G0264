const keyMap = {
  ArrowUp: "boost",
  KeyW: "boost",
  ArrowDown: "brake",
  KeyS: "brake",
  ArrowLeft: "steerLeft",
  KeyA: "steerLeft",
  ArrowRight: "steerRight",
  KeyD: "steerRight",
  Space: "jump",
};

export class Input {
  constructor() {
    this.keys = new Set();
    this.pointerActions = new Set();
    this.jumpQueued = false;
    this.boostQueued = false;
    this.enabled = false;
    this.controls = {
      boost: document.querySelector("#boostButton"),
      brake: document.querySelector("#brakeButton"),
      jump: document.querySelector("#jumpButton"),
    };

    window.addEventListener("keydown", (event) => {
      if (event.code === "Enter") {
        if (!(event.target instanceof HTMLButtonElement)) this.onStart?.();
        return;
      }
      if (keyMap[event.code] && this.enabled) {
        event.preventDefault();
        if (event.code === "Space" && !this.keys.has(event.code)) this.jumpQueued = true;
        if (keyMap[event.code] === "boost" && !this.keys.has(event.code)) this.boostQueued = true;
        this.keys.add(event.code);
        this.updateButtons();
      }
    });

    window.addEventListener("keyup", (event) => {
      this.keys.delete(event.code);
      this.updateButtons();
    });

    window.addEventListener("blur", () => {
      this.clear();
    });

    Object.entries(this.controls).forEach(([action, button]) => {
      button.addEventListener("pointerdown", (event) => {
        if (!this.enabled) return;
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        this.pointerActions.add(action);
        if (action === "jump") this.jumpQueued = true;
        if (action === "boost") this.boostQueued = true;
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
      boost: this.boostQueued,
      brake: pressed("brake"),
      steerLeft: pressed("steerLeft"),
      steerRight: pressed("steerRight"),
      jump: this.jumpQueued,
    };
    this.jumpQueued = false;
    this.boostQueued = false;
    this.updateButtons();
    return input;
  }

  clear() {
    this.keys.clear();
    this.pointerActions.clear();
    this.jumpQueued = false;
    this.boostQueued = false;
    this.updateButtons();
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (!enabled) this.clear();
  }

  updateButtons() {
    Object.entries(this.controls).forEach(([action, button]) => {
      const active = !button.disabled && (
        this.pointerActions.has(action)
        || [...this.keys].some((code) => keyMap[code] === action)
      );
      button.classList.toggle("is-pressed", active);
    });
  }
}
