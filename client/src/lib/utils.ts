import type { Session } from '@/lib/api'

export function resolveUserImage(user: Session['user']) {
    if (user.image) {
        return user.image
    } else {
        return `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(user.firstName + ' ' + user.lastName)}`
    }
}
