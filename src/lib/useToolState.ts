import { onSettled } from 'solid-js'
import { decodeState, readSharedParam, withoutLegacyParam, TOOL_STATE_REQUEST, TOOL_STATE_RESPONSE } from './share'

interface UseToolStateOptions {
  /** Called with saved state decoded from the URL #s= fragment (or a legacy ?s=) */
  onRestore: (saved: Record<string, unknown>) => void
  /** Returns current component state for sharing */
  getState: () => Record<string, unknown>
}

export function useToolState(options: UseToolStateOptions): void {
  // onSettled cannot take an async callback: the restore runs as a detached
  // task and the listener teardown is returned as the cleanup.
  onSettled(() => {
    const handler = () => {
      window.dispatchEvent(
        new CustomEvent(TOOL_STATE_RESPONSE, {
          detail: { state: options.getState() },
        }),
      )
    }

    const shared = readSharedParam(location)
    // A legacy ?s= link: take the state out of the query so it is not sent
    // again on reload or kept in server-visible history entries.
    if (shared?.legacy) history.replaceState(history.state, '', withoutLegacyParam(location.href))

    let disposed = false
    void decodeState(shared?.value ?? null).then((saved) => {
      if (disposed) return
      if (saved) options.onRestore(saved)
      window.addEventListener(TOOL_STATE_REQUEST, handler)
    })

    return () => {
      disposed = true
      window.removeEventListener(TOOL_STATE_REQUEST, handler)
    }
  })
}
