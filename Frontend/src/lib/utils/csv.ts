/**
 * Parses a CSV string into an array of objects.
 * Assumes the first row is the header.
 */
export function parseCSV(content: string): any[] {
    const lines = content.split(/\r?\n/).filter(line => line.trim() !== '');
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim());

    return lines.slice(1).map(line => {
        // Handle simple CSV splitting (does not handle quoted values with commas perfectly, but sufficient for this use case)
        const values = line.split(',');
        const entry: any = {};

        headers.forEach((header, index) => {
            let value = values[index]?.trim();
            // Basic quote removal
            if (value && value.startsWith('"') && value.endsWith('"')) {
                value = value.slice(1, -1);
            }
            entry[header] = value;
        });

        return entry;
    });
}
