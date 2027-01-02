export type Member = { username: string, type: string }

export type CanEditFct = (members: readonly Member[], username: string) => boolean

export const canEdit: CanEditFct = (members, username) => {
  const found = members.find(m => m.username === username)
  if (!found) return false
  return [ "creator", "write" ].includes(found.type)
}