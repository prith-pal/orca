import { useTranslate } from '@/i18n/use-translate'
import type { NativeChatToolRunDrawnRow } from '../../runs/use-native-chat-tool-run-window'
import { WorkerDockRow, type WorkerDockRowView } from './WorkerDockRow'
import type { WorkerDockIdentity } from './worker-dock-groups'

/** The open card's drawn rows. With agents and background commands both listed, each set is its
 *  own named group and a quiet label (not a focus stop) sits above the first command row. */
export function WorkerDockGroupedRows({
  items,
  drawn,
  firstCommand,
  small,
  measureRow,
  rows,
  mixed,
  visible,
  pending,
  onOpen,
  onAction
}: {
  items: readonly WorkerDockIdentity[]
  drawn: readonly NativeChatToolRunDrawnRow[]
  /** Index of the first background command when both groups are listed, else -1. */
  firstCommand: number
  small: boolean
  measureRow: (element: HTMLDivElement | null) => void
  rows: ReadonlyMap<string, WorkerDockRowView>
  mixed: boolean
  visible: boolean
  pending: ReadonlySet<string>
  onOpen: (row: WorkerDockRowView, opener: HTMLElement) => void
  onAction: (row: WorkerDockRowView, action: 'stop' | 'clear') => void
}) {
  const t = useTranslate()
  const commandsLabel = t('components.native-chat.workerDock.commandsRegion', 'Background commands')
  const renderRow = (item: NativeChatToolRunDrawnRow) => {
    const identity = items[item.index]
    const row = rows.get(identity.id)
    return (
      <div
        key={identity.id}
        data-index={item.index}
        ref={small ? undefined : measureRow}
        style={{
          position: small ? 'relative' : 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          transform: small ? undefined : `translateY(${item.start}px)`
        }}
      >
        {item.index === firstCommand ? (
          // Its group carries the name for assistive technology; the label itself is not a focus stop.
          <div
            aria-hidden="true"
            data-worker-dock-group-label=""
            className="mt-1 flex h-6 items-center border-t border-border pl-2 pt-1 text-xs text-muted-foreground"
          >
            <span className="min-w-0 truncate">{commandsLabel}</span>
          </div>
        ) : null}
        {/* One component either way, so focus on a loading row survives its details arriving. */}
        <WorkerDockRow
          id={identity.id}
          row={row}
          mixed={mixed}
          visible={visible}
          pending={row ? pending.has(row.id) : false}
          onOpen={onOpen}
          onAction={onAction}
        />
      </div>
    )
  }
  if (firstCommand < 0) {
    return <>{drawn.map(renderRow)}</>
  }
  return (
    <>
      <div
        role="group"
        aria-label={t('components.native-chat.workerDock.workersRegion', 'Workers')}
      >
        {drawn.filter((item) => item.index < firstCommand).map(renderRow)}
      </div>
      <div role="group" aria-label={commandsLabel}>
        {drawn.filter((item) => item.index >= firstCommand).map(renderRow)}
      </div>
    </>
  )
}
