import { client } from './client.js'

export const registerOwner = async (payload) => {
  const response = await client.post('/auth/register', payload)
  return response.data.data
}

export const loginOwner = async (payload) => {
  const response = await client.post('/auth/login', payload)
  return response.data.data
}
