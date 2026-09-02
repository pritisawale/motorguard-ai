// Storage Keys
const REGISTERED_USERS_KEY = 'mg_registered_users'
const AUTH_SESSION_KEY = 'mg_auth'

/**
 * Get map of all registered users from localStorage
 */
export function getRegisteredUsers() {
  try {
    const data = localStorage.getItem(REGISTERED_USERS_KEY)
    return data ? JSON.parse(data) : {}
  } catch (e) {
    console.error('Error reading registered users from localStorage:', e)
    return {}
  }
}

/**
 * Compute 2-letter uppercase initials from full name
 */
export function getInitials(name) {
  if (!name || typeof name !== 'string') return 'MG'
  const trimmed = name.trim()
  if (!trimmed) return 'MG'
  const parts = trimmed.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  }
  return trimmed.slice(0, 2).toUpperCase()
}

/**
 * Derive a clean formatted name from email (e.g. priti.sawale@domain.com -> Priti Sawale)
 */
export function deriveNameFromEmail(email) {
  if (!email || typeof email !== 'string') return 'Operator'
  const localPart = email.split('@')[0] || 'User'
  const words = localPart.split(/[._-]+/).filter(Boolean)
  if (words.length === 0) return 'Operator'
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ')
}

/**
 * Save active user session to localStorage
 */
export function setCurrentUserSession(userProfile, oldEmail) {
  const name = userProfile.name || deriveNameFromEmail(userProfile.email)
  const initials = getInitials(name)
  const newEmail = userProfile.email ? userProfile.email.toLowerCase().trim() : ''
  const previousEmail = oldEmail ? oldEmail.toLowerCase().trim() : newEmail

  const session = {
    name,
    email: newEmail,
    company: userProfile.company || 'Industrial Plant',
    role: userProfile.role || 'Maintenance Engineer',
    initials,
    isDemo: !!userProfile.isDemo,
    authenticated: true,
    loginAt: new Date().toISOString(),
  }
  localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session))

  // Also update persistent user accounts database if account exists
  if (newEmail) {
    const users = getRegisteredUsers()
    const existingAccount = users[previousEmail] || users[newEmail] || {}

    if (previousEmail && previousEmail !== newEmail && users[previousEmail]) {
      delete users[previousEmail]
    }

    users[newEmail] = {
      ...existingAccount,
      name,
      email: newEmail,
      company: session.company,
      role: session.role,
    }
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users))
  }
  return session
}

/**
 * Register a new user account into persistent registry & set active session
 */
export function registerUser({ name, email, company, role, password }) {
  const normalizedEmail = email.toLowerCase().trim()
  const users = getRegisteredUsers()

  const userProfile = {
    name: name.trim(),
    email: normalizedEmail,
    company: company ? company.trim() : 'Industrial Plant',
    role: role || 'Maintenance Engineer',
    password: password || '',
    registeredAt: new Date().toISOString(),
  }

  // Save to persistent user accounts database
  users[normalizedEmail] = userProfile
  localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users))

  // Set current active session
  return setCurrentUserSession(userProfile)
}

/**
 * Authenticate login against registered accounts registry
 */
export function loginUser({ email, password, role }) {
  const normalizedEmail = email.toLowerCase().trim()
  const users = getRegisteredUsers()
  const registeredUser = users[normalizedEmail]

  let userProfile

  if (registeredUser) {
    // Found exact registered account! Preserve their registered name & details.
    userProfile = {
      ...registeredUser,
      role: role || registeredUser.role,
    }
  } else {
    // If not previously registered, derive readable name and register account into database so it persists on next login
    const derivedName = deriveNameFromEmail(normalizedEmail)
    userProfile = {
      name: derivedName,
      email: normalizedEmail,
      company: 'Industrial Plant',
      role: role || 'Maintenance Engineer',
      password: password || '',
      registeredAt: new Date().toISOString(),
    }
    users[normalizedEmail] = userProfile
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users))
  }

  return setCurrentUserSession(userProfile)
}

/**
 * Authenticate as Demo User
 */
export function loginAsDemoUser() {
  const demoProfile = {
    name: 'Demo Maintenance Engineer',
    email: 'demo@motorguard.ai',
    company: 'MotorGuard Industrial Demo',
    role: 'Maintenance Engineer',
    isDemo: true,
  }
  return setCurrentUserSession(demoProfile)
}

/**
 * Retrieve current active session
 */
export function getCurrentUserSession() {
  try {
    const data = localStorage.getItem(AUTH_SESSION_KEY)
    if (!data) return null
    const parsed = JSON.parse(data)
    if (!parsed || !parsed.name) return null
    return {
      ...parsed,
      initials: getInitials(parsed.name),
    }
  } catch (e) {
    console.error('Error parsing auth session:', e)
    return null
  }
}

/**
 * Logout current session (removes session only, leaving registered accounts registry intact)
 */
export function logoutUserSession() {
  localStorage.removeItem(AUTH_SESSION_KEY)
}

/**
 * Update user password in persistent registry
 */
export function updateUserPassword(email, newPassword) {
  if (!email) return false
  const normalizedEmail = email.toLowerCase().trim()
  const users = getRegisteredUsers()

  if (users[normalizedEmail]) {
    users[normalizedEmail].password = newPassword
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users))
    return true
  }
  return false
}
