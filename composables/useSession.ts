import { useStorage } from "@vueuse/core"
import { find } from "lodash";
import { isAuthenticated } from "~/features/sessions/core/shared/isAuthenticated";
import type { LegacyToken } from "~/types/authentication/AccessToken";
import type { Session } from "~/types/authentication/Session"
import type { Right } from "~/types/permissions/Right";

const defaultSession: Session = {
  id: '', token: '', admin: false, rights: [], account: {
    id: '', username: 'unknown', email: 'unknown@synple.app'
  },
  refreshToken: "", accessExpiresAt: 0
}

function reset() {
  clear()
  navigateTo('/');
}

function clear() {
  storage.value = defaultSession;
}

const storage = useStorage('session', defaultSession, localStorage, { mergeDefaults: true });

export function useSession() {
  return {
    get token(): string {
      return storage.value.token
    },
    get admin(): boolean {
      return storage.value.admin;
    },
    get authenticated(): boolean {
      return isAuthenticated(storage.value.token)
    },
    get username(): string {
      return storage.value.account.username;
    },
    get accountId(): string {
      return storage.value.account.id;
    },
    can(right: string): boolean {
      return !!find(storage.value.rights, (r: Right) => r.label === right)
    },
    store(session: Session) {
      storage.value = session
    },
    storeToken({ accessExpiresAt, token, rights, account }: LegacyToken) {
      const newAccount = {
        ...storage.value.account, username: account.username
      }
      storage.value = {
        ...storage.value, accessExpiresAt, rights, token, account: newAccount
      }
    },
    get refreshToken(): string {
      return storage.value.refreshToken
    },
    get accessExpiresAt(): number {
      return storage.value.accessExpiresAt
    },
    reset,
    clear,
  }
}