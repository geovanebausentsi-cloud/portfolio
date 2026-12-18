import { useEffect, useEffectEvent } from "react";

export type GamepadAction = "up" | "down" | "confirm" | "back";

type GamepadHandlers = Partial<Record<GamepadAction, () => void>>;

// Índices do layout padrão (W3C "Standard Gamepad").
const BUTTON = { confirm: 0, back: 1, up: 12, down: 13 } as const;
const LEFT_STICK_Y = 1;
const DEADZONE = 0.5;

// Segurar cima/baixo repete o movimento, como em menu de videogame.
const REPEAT_DELAY_MS = 400;
const REPEAT_INTERVAL_MS = 150;
const REPEATABLE = new Set<GamepadAction>(["up", "down"]);
const ACTIONS: GamepadAction[] = ["up", "down", "confirm", "back"];

function isPressed(pad: Gamepad, action: GamepadAction): boolean {
  const stickY = pad.axes[LEFT_STICK_Y] ?? 0;

  switch (action) {
    case "up":
      return Boolean(pad.buttons[BUTTON.up]?.pressed) || stickY < -DEADZONE;
    case "down":
      return Boolean(pad.buttons[BUTTON.down]?.pressed) || stickY > DEADZONE;
    case "confirm":
      return Boolean(pad.buttons[BUTTON.confirm]?.pressed);
    case "back":
      return Boolean(pad.buttons[BUTTON.back]?.pressed);
  }
}

function readGamepads(): Gamepad[] {
  try {
    return navigator.getGamepads().filter((pad): pad is Gamepad => pad !== null && pad.connected);
  } catch {
    // SecurityError: a página não tem permissão para usar controles.
    return [];
  }
}

export function useGamepad(handlers: GamepadHandlers) {
  const fire = useEffectEvent((action: GamepadAction) => {
    handlers[action]?.();
  });

  useEffect(() => {
    if (typeof navigator.getGamepads !== "function") return;

    // Momento em que cada ação segurada pode disparar de novo.
    const nextFire = new Map<GamepadAction, number>();
    // false = botões já apertados ao abrir a tela são ignorados (ex.: o A que abriu a página).
    let primed = false;
    let frame = 0;

    const poll = (time: number) => {
      const pads = readGamepads();

      for (const action of ACTIONS) {
        const pressed = pads.some((pad) => isPressed(pad, action));

        if (!pressed) {
          nextFire.delete(action);
          continue;
        }

        if (!primed) {
          nextFire.set(action, Infinity);
          continue;
        }

        const scheduled = nextFire.get(action);

        if (scheduled === undefined) {
          fire(action);
          nextFire.set(action, REPEATABLE.has(action) ? time + REPEAT_DELAY_MS : Infinity);
        } else if (time >= scheduled) {
          fire(action);
          nextFire.set(action, time + REPEAT_INTERVAL_MS);
        }
      }

      if (pads.length > 0) primed = true;
      frame = pads.length > 0 ? requestAnimationFrame(poll) : 0;
    };

    const start = () => {
      if (!frame) frame = requestAnimationFrame(poll);
    };

    // O controle "acordou" com um botão: esse aperto é intencional e deve contar.
    const onConnect = () => {
      primed = true;
      start();
    };

    window.addEventListener("gamepadconnected", onConnect);
    start(); // caso o controle já esteja conectado

    return () => {
      window.removeEventListener("gamepadconnected", onConnect);
      cancelAnimationFrame(frame);
    };
  }, []);
}