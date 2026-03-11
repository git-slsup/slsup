/**
 * Validates a redirect URL against an allowlist.
 * Currently allows only internal relative paths to prevent Open Redirect vulnerabilities.
 */
export const isValidRedirect = (url: string | null | undefined): boolean => {
    if (!url) return false;

    // Only allow URLs starting with a single '/' followed by alphanumeric or common path characters.
    // This rejects absolute URLs (starting with //, http:, etc.) and protocol handlers like javascript:.
    const internalPathRegex = /^\/([a-zA-Z0-9-._~%!$&'()*+,;=:@/?]*)$/;
    
    // Prevent double slashes at the start which can be interpreted as protocol-relative URLs
    if (url.startsWith('//')) return false;

    return internalPathRegex.test(url);
};
