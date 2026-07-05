const KEY = "ktx_auth";

export function setAuth(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
}

export function getAuth() {
    try {
        return JSON.parse(localStorage.getItem(KEY)) || null;
    } catch (error) {
        return null;
    }
}

export function clearAuth() {
    localStorage.removeItem(KEY);
}

export function getToken() {
    return getAuth()?.token || null;
}

export function getRole() {
    return getAuth()?.role || null;
}
