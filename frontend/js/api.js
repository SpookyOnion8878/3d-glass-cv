/** API client for the evidence-backed portfolio backend. */

const API_BASE = '/api';
const FETCH_TIMEOUT = 10000;

async function fetchJSON(endpoint) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT);

    try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
            signal: controller.signal,
        });
        if (!response.ok) {
            throw new Error(`API error: ${response.status} ${response.statusText}`);
        }
        return await response.json();
    } catch (error) {
        if (error.name === 'AbortError') {
            throw new Error(`Request timed out after ${FETCH_TIMEOUT / 1000}s: ${endpoint}`);
        }
        throw error;
    } finally {
        clearTimeout(timer);
    }
}

export const api = {
    getCV: () => fetchJSON('/cv'),
    getProfile: () => fetchJSON('/profile'),
    getSkills: () => fetchJSON('/skills'),
    getExperience: () => fetchJSON('/experience'),
    getEducation: () => fetchJSON('/education'),
    getProjects: () => fetchJSON('/projects'),
    getContact: () => fetchJSON('/contact'),
};

/** Loads the entire CV in a single request. */
export async function preloadAllData() {
    return api.getCV();
}