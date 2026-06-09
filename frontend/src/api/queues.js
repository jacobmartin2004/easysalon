import { client } from './client.js'

export const addCustomerToQueue = async (payload) => {
  const response = await client.post('/queues', payload)
  return response.data.data
}

export const addWalkIns = async (count) => {
  const response = await client.post('/queues/bulk', count)
  return response.data.data
}

export const getQueueBySalonId = async (salonId) => {
  const response = await client.get(`/queues/${salonId}`)
  return response.data.data
}

export const startQueueService = async (queueId) => {
  const response = await client.patch(`/queues/${queueId}/start`)
  return response.data.data
}

export const completeQueueService = async (queueId) => {
  const response = await client.patch(`/queues/${queueId}/complete`)
  return response.data.data
}

export const removeLatestWaitingCustomer = async () => {
  const response = await client.delete('/queues/waiting/latest')
  return response.data.data
}

export const removeLatestWaitingCustomerWithBarber = async (barberName) => {
  const response = await client.delete('/queues/waiting/latest', {
    data: { barberName },
  })
  return response.data.data
}

export const getQueueActivityHistory = async () => {
  const response = await client.get('/queues/activity/history')
  return response.data.data
}
