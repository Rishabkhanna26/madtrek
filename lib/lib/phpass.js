// Minimal phpass portable hashes verify/hash implementation for Node (ESM)
import crypto from 'crypto'
const itoa64 = './0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
function password_crypt_private(password, setting) {
  const output = '*0'
  if (setting.substr(0, 3) !== '$P$' && setting.substr(0, 3) !== '$H$') return output
  const count_log2 = itoa64.indexOf(setting.charAt(3))
  if (count_log2 < 7 || count_log2 > 30) return output
  const count = 1 << count_log2
  const salt = setting.substr(4, 8)
  if (salt.length !== 8) return output
  let hash = crypto.createHash('md5').update(salt + password).digest()
  for (let i = 0; i < count; i++) {
    hash = crypto.createHash('md5').update(Buffer.concat([hash, Buffer.from(password)])).digest()
  }
  let output64 = setting.substr(0, 12)
  let i = 0
  let value
  do {
    value = (hash[i] & 0xff) | ((hash[i + 1] & 0xff) << 8) | ((hash[i + 2] & 0xff) << 16)
    let j = 0
    do {
      output64 += itoa64[value & 0x3f]
      value = value >> 6
    } while (++j < 4)
    i += 3
  } while (i < 16)
  return output64.substr(0, setting.length)
}
function password_check(password, stored) {
  if (stored.length === 0) return false
  if (stored.charAt(0) === '*') return stored === password
  if (stored.substr(0, 3) === '$P$' || stored.substr(0, 3) === '$H$') {
    const hash = password_crypt_private(password, stored)
    return hash === stored
  }
  const md5 = crypto.createHash('md5').update(password).digest('hex')
  return md5 === stored
}
function gensalt_private(input, iteration_count_log2) {
  let output = '$P$'
  output += itoa64[Math.min(iteration_count_log2 + 5, 30)]
  let salt = crypto.randomBytes(6).toString('base64')
  salt = salt.replace(/\+/g, '.').replace(/\//g, '.')
  salt = salt.replace(/=/g, '').substr(0, 8)
  output += salt
  return output
}
function password_hash(password) {
  const it = 8
  const setting = gensalt_private(password, it)
  let hash = crypto.createHash('md5').update(setting.substr(4, 8) + password).digest()
  const count = 1 << it
  for (let i = 0; i < count; i++) {
    hash = crypto.createHash('md5').update(Buffer.concat([hash, Buffer.from(password)])).digest()
  }
  let output64 = setting.substr(0, 12)
  let i = 0
  do {
    let value = (hash[i] & 0xff) | ((hash[i + 1] & 0xff) << 8) | ((hash[i + 2] & 0xff) << 16)
    let j = 0
    do {
      output64 += itoa64[value & 0x3f]
      value = value >> 6
    } while (++j < 4)
    i += 3
  } while (i < 16)
  return output64.substr(0, setting.length)
}
export { password_check, password_hash }
