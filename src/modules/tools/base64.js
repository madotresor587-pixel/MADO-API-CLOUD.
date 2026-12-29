export function encodeBase64(text) {
  return Buffer.from(text, 'utf8').toString('base64');
}

export function decodeBase64(text) {
  if (
    typeof text !== 'string' ||
    !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(text)
  ) {
    throw new Error('Invalid Base64 input');
  }

  return Buffer.from(text, 'base64').toString('utf8');
}
