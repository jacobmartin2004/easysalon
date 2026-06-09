import { client } from './client.js'

export const getMySalon = async () => {
  const response = await client.get('/salons/me')
  return response.data.data.salon
}

export const createSalon = async (payload) => {
  const response = await client.post('/salons', payload)
  return response.data.data.salon
}

export const updateSalon = async (payload) => {
  const response = await client.put('/salons/me', payload)
  return response.data.data.salon
}

export const getSalonById = async (salonId) => {
  const response = await client.get(`/salons/${salonId}`)
  return response.data.data.salon
}

export const searchSalons = async (query) => {
  const response = await client.get('/salons/search', {
    params: { query },
  })
  return response.data.data.salons
}
