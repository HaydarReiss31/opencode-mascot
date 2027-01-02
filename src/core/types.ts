/**
 * Current state of the mascot, determines which expression is shown.
 */
export type MascotState = 'idle' | 'busy' | 'thinking' | 'sleeping' | 'happy';

/**
 * Animation timing configuration with sensible defaults.
 */
export interface AnimationConfig {
  blinkInterval?: number;
  blinkChance?: number;
  expressionInterval?: number;
  idleTimeout?: number;
  breathInterval?: number;
  walkEnabled?: boolean;
  walkMinDelay?: number;
  walkMaxDelay?: number;
  jumpMinDelay?: number;
  jumpMaxDelay?: number;
}

// ─── Effect system types ───

/**
 * Context passed to EffectRenderFn.
 */
export interface EffectRenderCtx {
  state: MascotState;
  frameName: string;
  breathPhase: boolean;
  jumpOffset: number;
  dragging: boolean;
}

/**
 * Pack-defined render effect. Called after built-in rendering (breathing),
 * before final output. Return modified lines.
 */
export type EffectRenderFn = (lines: string[], ctx: EffectRenderCtx) => string[];

/**
 * Effect bundle for pack-specific visual touches.
 */
export interface MascotEffects {
  /** Render hook — modify lines based on state/signals */
  render: EffectRenderFn;
}

/**
 * A complete mascot pack definition.
 *
 * Frames are plain string arrays — each string is one line, all lines same width.
 * "default" is required; all other expressions are optional.
 */
export interface MascotPack {
  name: string;
  displayName: string;
  version: string;
  author: string;
  description: string;

  /** ASCII-art frames keyed by expression name. "default" is required. */
  frames: {
    default: string[];
    blink?: string[];
    happy?: string[];
    thinking?: string[];
    /** Optional multi-frame animation played while the mascot is thinking */
    thinkingFrames?: string[][];
    sleeping?: string[];
  };

  /** Optional color for the mascot text */
  colors?: {
    defaultFg?: string;
  };

  animations?: AnimationConfig;

  /** Mascot-specific render effects */
  effects?: MascotEffects;
}

// ─── Prop system types ───

/** 道具包定义 */
export interface PropPack {
  name: string;
  /** 静态帧（string[]）或多帧动画（string[][]），每行必须等宽 */
  frames: string[] | string[][];
  /** 多帧动画时的帧切换间隔ms，默认 800 */
  frameInterval?: number;
}
