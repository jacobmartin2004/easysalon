import { client } from './client.js'

export const getMyServices = async () => {
  const response = await client.get('/services')
  return response.data.data.services
}

export const createService = async (payload) => {
  const response = await client.post('/services', payload)
  return response.data.data.service
}

export const updateService = async (serviceId, payload) => {
  const response = await client.put(`/services/${serviceId}`, payload)
  return response.data.data.service
}

export const deleteService = async (serviceId) => {
  const response = await client.delete(`/services/${serviceId}`)
  return response.data.data.service
}

export const getSalonServices = async (salonId) => {
  const response = await client.get(`/services/salon/${salonId}`)
  return response.data.data.services
}
