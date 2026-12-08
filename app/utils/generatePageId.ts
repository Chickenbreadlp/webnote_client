export function generatePageId(title: string): string {
    const titleSegments = title.split(' ');

    if (titleSegments.length > 0) {
        titleSegments[0] = titleSegments[0]?.toLowerCase() || '';
        for (let i = 1; i < titleSegments.length; i++) {
            if (titleSegments[i] && typeof titleSegments[i] === 'string') {
                const segment = titleSegments[i] as string;
                titleSegments[i] = segment.substring(0, 1).toUpperCase() + segment.substring(1).toLowerCase();
            }
        }
    }

    // URI encode the ID to ensure / in the name doesn't break things
    return encodeURIComponent(titleSegments.join(''));
}