import { Loading, Show } from 'solid-js'
import { dynamic } from '@solidjs/web'
import { toolComponents } from '../config/tool-components'
import type { Language } from '../i18n'

interface Props {
  toolId: string
  lang: Language
}

export default function ToolRenderer(props: Props) {
  // dynamic() reads props.toolId inside its own memo: Solid 2 warns on prop
  // reads at the top of a component body (STRICT_READ_UNTRACKED).
  const Tool = dynamic(() => toolComponents[props.toolId])

  return (
    <Show
      when={toolComponents[props.toolId]}
      fallback={
        <div class="rounded-lg border border-border bg-surface-raised p-8 text-center text-text-muted">
          Tool not found
        </div>
      }
    >
      <Loading
        fallback={
          <div class="flex items-center justify-center py-12">
            <div class="h-6 w-6 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          </div>
        }
      >
        <Tool lang={props.lang} />
      </Loading>
    </Show>
  )
}
