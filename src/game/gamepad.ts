// Controller input through the browser's Gamepad API (it has no button events, so it's read every frame)

// Button numbers of the "standard" layout (Xbox / PlayStation names)
const CONFIRM_BUTTON = 0 // A / ✕
const MENU_BUTTON = 9 // Menu / Options
// No sticks: they're too easy to move by accident
const LEFT_BUTTONS = [4, 6, 14] // LB / L1, LT / L2, D-pad left
const RIGHT_BUTTONS = [5, 7, 15] // RB / R1, RT / R2, D-pad right
const TRIGGERS = [6, 7]

// A trigger turns when pulled past the first value, and must come back to the second to turn again
const TRIGGER_ON = 0.5
const TRIGGER_OFF = 0.3

type Side = 'left' | 'right'

export interface GamepadActions {
  confirm: boolean
  menu: boolean
  turns: Side[]
  connected: boolean // a usable controller is there
  lost: boolean // the controller being played with has just disconnected
}

const isPressed = (button: GamepadButton, index: number, wasPressed: boolean): boolean =>
  TRIGGERS.includes(index)
    ? button.value > (wasPressed ? TRIGGER_OFF : TRIGGER_ON)
    : button.pressed

export const createGamepadInput = () => {
  const states = new Map<number, boolean[]>() // which buttons were down, per controller
  let activeIndex: number | null = null // the controller being played with, if any

  // Only the standard layout: on anything else we can't tell which button is which
  const getPads = () =>
    (navigator.getGamepads?.() ?? []).filter(
      (pad): pad is Gamepad => !!pad && pad.connected && pad.mapping === 'standard'
    )

  // What was newly pressed since the last call
  const poll = (): GamepadActions => {
    const pads = getPads()
    const actions: GamepadActions = {
      confirm: false,
      menu: false,
      turns: [],
      connected: pads.length > 0,
      lost: false
    }

    for (const index of [...states.keys()]) {
      if (pads.some((pad) => pad.index === index)) continue
      states.delete(index)
      if (index === activeIndex) {
        activeIndex = null
        actions.lost = true
      }
    }

    for (const pad of pads) {
      const previous = states.get(pad.index)
      const pressed = pad.buttons.map((button, i) => isPressed(button, i, !!previous?.[i]))
      states.set(pad.index, pressed)

      // The press that makes the browser reveal the controller only wakes it up
      if (!previous) continue

      const justPressed = (button: number) => pressed[button] && !previous[button]
      const confirm = justPressed(CONFIRM_BUTTON)
      const menu = justPressed(MENU_BUTTON)
      const turns: Side[] = []
      if (LEFT_BUTTONS.some(justPressed)) turns.push('left')
      if (RIGHT_BUTTONS.some(justPressed)) turns.push('right')

      if (confirm || menu || turns.length) activeIndex = pad.index
      actions.confirm ||= confirm
      actions.menu ||= menu
      actions.turns.push(...turns)
    }

    return actions
  }

  // The player switched to keyboard or touch: no rumble, and no pause if the controller disconnects
  const deactivate = () => {
    activeIndex = null
  }

  // Short buzz on the controller being played with, where the browser supports it
  const rumble = () => {
    const pad = getPads().find((pad) => pad.index === activeIndex)
    pad?.vibrationActuator
      ?.playEffect?.('dual-rumble', { duration: 250, strongMagnitude: 1, weakMagnitude: 0.6 })
      ?.catch(() => {}) // not supported by this controller
  }

  return { poll, deactivate, rumble }
}
