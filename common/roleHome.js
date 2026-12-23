export const LOGIN_PAGE_URL = '/pages/index/login'

export const ROLE_HOME_MAP = {
  PATIENT: '/packageBusiness/pages/index/home',
  CS: '/packageBusiness/pages/index/workBench',
  CAREGIVER: '/pages/index/caregiverIndex',
  DOCTOR: '/packageBusiness/pages/index/doctorIndex'
}

const ROLE_KEYS = [
  'role',
  'roleCode',
  'roleType',
  'userType',
  'identity',
  'identityCode',
  'roles',
  'rolesJson',
  'authorities',
  'roleName',
  'identityName'
]

const USER_CONTAINER_KEYS = [
  'user',
  'userInfo',
  'profile',
  'account',
  'staff',
  'doctor',
  'escort',
  'caregiver'
]

function isRecord(value) {
  return Object.prototype.toString.call(value) === '[object Object]'
}

function normalizeRoleValue(value, isRoleEntry) {
  if (!value) return ''

  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index += 1) {
      const role = normalizeRoleValue(value[index], true)
      if (role) return role
    }
    return ''
  }

  if (isRecord(value)) {
    return normalizeRoleValue(
      value.role || value.roleCode || value.code || value.authority ||
      value.roleName || value.identity || (isRoleEntry ? value.name : '')
    )
  }

  const original = String(value).trim()
  if (!original) return ''

  if ((original.charAt(0) === '[' && original.charAt(original.length - 1) === ']') ||
    (original.charAt(0) === '{' && original.charAt(original.length - 1) === '}')) {
    try {
      return normalizeRoleValue(JSON.parse(original))
    } catch (error) {
      // Not JSON; continue with ordinary role-name matching.
    }
  }

  const text = original.toUpperCase().replace(/^ROLE_/, '')
  if (ROLE_HOME_MAP[text]) return text

  if (text === 'AGENT' || text.indexOf('CUSTOMER_SERVICE') > -1 ||
    text.indexOf('CUSTOMER-SERVICE') > -1 || original.indexOf('客服') > -1) {
    return 'CS'
  }

  if (text === 'ESCORT' || text === 'STATION' || text.indexOf('CAREGIVER') > -1 ||
    text.indexOf('ESCORT') > -1 || original.indexOf('陪诊') > -1 ||
    original.indexOf('照护') > -1 || original.indexOf('驻点') > -1) {
    return 'CAREGIVER'
  }

  if ((text === 'PHYSICIAN' || text.indexOf('DOCTOR') > -1 || original.indexOf('医生') > -1) &&
    text.indexOf('ASSISTANT') === -1 && original.indexOf('助理') === -1) {
    return 'DOCTOR'
  }

  if (text.indexOf('PATIENT') > -1 || original.indexOf('患者') > -1) {
    return 'PATIENT'
  }

  return ''
}

export function readStoredUser() {
  try {
    const raw = uni.getStorageSync('userInfo')
    if (!raw) return {}
    return typeof raw === 'string' ? JSON.parse(raw) : raw
  } catch (error) {
    console.error('读取userInfo失败', error)
    return {}
  }
}

export function resolveRole(source) {
  if (!source) return ''

  const directRole = normalizeRoleValue(source)
  if (directRole) return directRole
  if (!isRecord(source)) return ''

  for (let index = 0; index < ROLE_KEYS.length; index += 1) {
    const role = normalizeRoleValue(source[ROLE_KEYS[index]], true)
    if (role) return role
  }

  for (let index = 0; index < USER_CONTAINER_KEYS.length; index += 1) {
    const container = source[USER_CONTAINER_KEYS[index]]
    if (!container || container === source) continue
    const role = resolveRole(container)
    if (role) return role
  }

  return ''
}

export function getRoleHome(source) {
  const data = source === undefined || source === null ? readStoredUser() : source
  const role = normalizeRoleValue(data) || resolveRole(data)
  return ROLE_HOME_MAP[role] || ''
}

export function hasLoginToken() {
  return !!(uni.getStorageSync('accessToken') || uni.getStorageSync('token'))
}

export function saveLoginUser(loginResult) {
  const data = loginResult || {}
  const nestedUser = data.user || data.userInfo || data.profile || data.account
  let user = isRecord(nestedUser) ? Object.assign({}, nestedUser) : {}

  if (!isRecord(nestedUser)) {
    user = Object.assign({}, data)
    delete user.accessToken
    delete user.token
    delete user.refreshToken
  }

  const role = resolveRole(data) || resolveRole(user)
  if (role) user.role = role
  uni.setStorageSync('userInfo', JSON.stringify(user))
  return user
}

export function mergeStoredUser(profile) {
  const current = readStoredUser()
  const patch = isRecord(profile) ? profile : {}
  const nested = patch.user || patch.userInfo || patch.profile || patch.account
  const user = Object.assign(
    {},
    isRecord(current) ? current : {},
    isRecord(nested) ? nested : {},
    patch
  )
  const role = resolveRole(patch) || resolveRole(current)
  if (role) user.role = role
  uni.setStorageSync('userInfo', JSON.stringify(user))
  return user
}

export function clearLoginSession() {
  uni.removeStorageSync('accessToken')
  uni.removeStorageSync('token')
  uni.removeStorageSync('refreshToken')
  uni.removeStorageSync('userInfo')
}

export function goToRoleHome(source, options) {
  const config = options || {}
  const user = source === undefined || source === null ? readStoredUser() : source
  const url = config.url || getRoleHome(user)

  if (!url) return false
  uni.reLaunch({
    url,
    fail(error) {
      if (typeof config.fail === 'function') config.fail(error)
    },
    complete() {
      if (typeof config.complete === 'function') config.complete()
    }
  })
  return true
}

export function backOrGoHome(options) {
  const pages = getCurrentPages()
  if (pages.length > 1) {
    uni.navigateBack({ delta: 1 })
    return true
  }

  if (!hasLoginToken()) {
    uni.reLaunch({ url: LOGIN_PAGE_URL })
    return false
  }

  if (goToRoleHome(undefined, options)) return true
  uni.reLaunch({ url: LOGIN_PAGE_URL })
  return false
}
