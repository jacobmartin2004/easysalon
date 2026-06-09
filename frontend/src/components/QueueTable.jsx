import { Button } from './Button.jsx'
import { EmptyState } from './EmptyState.jsx'
import { StatusBadge } from './StatusBadge.jsx'

export function QueueTable({
  queue,
  onStart,
  onComplete,
  actionLoadingId,
  manageMode = false,
}) {
  if (!queue.length) {
    return (
      <EmptyState
        title="Queue is clear"
        description="New walk-ins will show up here as soon as they are added."
      />
    )
  }

  return (
    <div className="overflow-hidden rounded-[28px] border border-white/10 bg-white/6">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm text-stone-200">
          <thead className="bg-white/6 text-xs uppercase tracking-[0.2em] text-stone-400">
            <tr>
              <th className="px-5 py-4">Token</th>
              <th className="px-5 py-4">Customer</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Created</th>
              {manageMode ? <th className="px-5 py-4 text-right">Actions</th> : null}
            </tr>
          </thead>
          <tbody>
            {queue.map((entry) => (
              <tr key={entry._id} className="border-t border-white/8">
                <td className="px-5 py-4 font-semibold text-white">#{entry.tokenNumber}</td>
                <td className="px-5 py-4">{entry.customerName}</td>
                <td className="px-5 py-4">
                  <StatusBadge status={entry.status} />
                </td>
                <td className="px-5 py-4 text-stone-400">
                  {new Date(entry.createdAt).toLocaleString()}
                </td>
                {manageMode ? (
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-3">
                      {entry.status === 'WAITING' ? (
                        <Button
                          variant="secondary"
                          onClick={() => onStart(entry._id)}
                          isLoading={actionLoadingId === entry._id}
                        >
                          Start
                        </Button>
                      ) : null}
                      {entry.status === 'IN_PROGRESS' ? (
                        <Button
                          onClick={() => onComplete(entry._id)}
                          isLoading={actionLoadingId === entry._id}
                        >
                          Complete
                        </Button>
                      ) : null}
                    </div>
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
