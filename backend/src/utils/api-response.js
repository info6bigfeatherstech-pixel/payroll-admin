export function sendData(response, data, statusCode = 200) {
  return response.status(statusCode).json({ data })
}

export function sendPage(response, data, pagination) {
  return response.status(200).json({ data, pagination })
}
