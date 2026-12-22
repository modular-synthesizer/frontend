// Routes that you can ONLY reach when NOT logged in the application.
export const ANONYMOUS_ROUTES: readonly string[] = [ "login", "register", "password-reset" ]
// Routes that can be both reached while logged in or not logged in.
export const PUBLIC_ROUTES: readonly string[] = [ "index" ]

export const HOME_PATH = "/"

export const RENEWAL_MARGIN = 30_000

export const PASSWORD_MIN_LENGTH = 15

export const PASSWORD_MAX_LENGTH = 128

export const USERNAME_FORMAT = /^[a-zA-Z0-9_-]{3,32}$/
