import { Button } from './Button.jsx'
import { EmptyState } from './EmptyState.jsx'

export function ServiceTable({ services, onEdit, onDelete, actionLoadingId }) {
  if (!services.length) {
    return (
      <EmptyState
        title="No services yet"
        description="Add your first service to start publishing pricing and duration."
      />
    )
  }

  return (
    <div className="overflow-hidden rounded-[28px] border border-white/10 bg-white/6">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm text-stone-200">
          <thead className="bg-white/6 text-xs uppercase tracking-[0.2em] text-stone-400">
            <tr>
              <th className="px-5 py-4">Service</th>
              <th className="px-5 py-4">Price</th>
              <th className="px-5 py-4">Duration</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {services.map((service) => (
              <tr key={service._id} className="border-t border-white/8">
                <td className="px-5 py-4 font-semibold text-white">{service.name}</td>
                <td className="px-5 py-4">Rs. {service.price}</td>
                <td className="px-5 py-4">{service.duration} mins</td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-3">
                    <Button variant="secondary" onClick={() => onEdit(service)}>
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => onDelete(service._id)}
                      isLoading={actionLoadingId === service._id}
                    >
                      Delete
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
