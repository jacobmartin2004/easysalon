export const lookupPincode = async (pincode) => {
  const response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`)

  if (!response.ok) {
    throw new Error('Unable to reach pincode service.')
  }

  const data = await response.json()
  const firstResult = data?.[0]

  if (!firstResult || firstResult.Status !== 'Success' || !Array.isArray(firstResult.PostOffice)) {
    throw new Error('No location details found for this pincode.')
  }

  return firstResult.PostOffice
}
