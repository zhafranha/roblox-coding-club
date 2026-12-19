/** Only the reviewed standalone adapter is authorized, in controlled local development. */
export interface ExecutionLimits {
  readonly startupMs: number
  readonly timeoutMs: number
  readonly memoryBytes: number
  readonly maxSourceBytes: number
  readonly maxOutputBytes: number
  readonly maxPrintCalls: number
}

export type ExecutionResult =
  | { status: 'completed'; output: string }
  | {
      status: 'error'
      reason: 'startup' | 'syntax' | 'runtime' | 'internal'
      message: string
      output: string
    }
  | {
      status: 'stopped'
      reason: 'cancelled' | 'timeout' | 'input' | 'output' | 'memory'
      output: string
    }

export interface LuauRuntime {
  /** Enforce all limits or fail closed. Cancellation must interrupt executing code. */
  run(source: string, limits: ExecutionLimits, signal: AbortSignal): Promise<ExecutionResult>
  /** Interrupt pending work and release execution resources. */
  dispose(): void
}
