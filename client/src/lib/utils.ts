import type { Session } from '@/lib/api'

export function resolveUserImage(user: Partial<Session['user']>) {
    if (user.image) {
        return user.image
    } else {
        return `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(user.firstName + ' ' + user.lastName)}`
    }
}

export function timeAgo(date: Date) {
    const now = new Date()
    const diffMs = date.getTime() - now.getTime()
    const diffSec = Math.round(Math.abs(diffMs) / 1000)

    const units = [
        { name: 'year', seconds: 31536000 },
        { name: 'month', seconds: 2592000 },
        { name: 'week', seconds: 604800 },
        { name: 'day', seconds: 86400 },
        { name: 'hour', seconds: 3600 },
        { name: 'minute', seconds: 60 },
        { name: 'second', seconds: 1 },
    ]

    for (const unit of units) {
        const count = Math.floor(diffSec / unit.seconds)
        if (count >= 1) {
            return diffMs < 0 ? `${count} ${unit.name} ago` : `in ${count} ${unit.name}`
        }
    }

    return 'just now'
}

export function capitalize(string: string = '') {
    return string.toLowerCase().replace(/^./, (char) => char.toUpperCase())
}
