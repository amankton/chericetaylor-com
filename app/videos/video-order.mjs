export function normalizePublishedAt(value) {
    try {
        const date = value instanceof Date
            ? value
            : typeof value?.toDate === "function"
                ? value.toDate()
                : null;
        return date instanceof Date && Number.isFinite(date.getTime()) ? date : null;
    } catch {
        return null;
    }
}

export function newestFirst(videos) {
    return [...videos].sort((a, b) => {
        const left = a.publishedAt?.getTime() ?? -Infinity;
        const right = b.publishedAt?.getTime() ?? -Infinity;
        if (left !== right) return left > right ? -1 : 1;
        return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    });
}

export function filterVideos(videos, searchTerm) {
    const term = searchTerm.toLowerCase();
    return videos.filter(video =>
        (typeof video.title === "string" && video.title.toLowerCase().includes(term)) ||
        (typeof video.description === "string" && video.description.toLowerCase().includes(term)) ||
        term === ""
    );
}
