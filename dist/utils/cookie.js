import ms from "ms";
import { config } from "../config/index.js";
const sharedCookieConfig = {
    httpOnly: true,
    sameSite: "lax",
    secure: config.isProduction,
    path: "/",
};
function setAccessToken(response, token) {
    return response.cookie(config.security.accessTokenName, token, Object.assign(Object.assign({}, sharedCookieConfig), { maxAge: ms(config.security.accessTokenTtl) }));
}
function setRefreshToken(response, token) {
    return response.cookie(config.security.refreshTokenName, token, Object.assign(Object.assign({}, sharedCookieConfig), { maxAge: ms(config.security.refreshTokenTtl) }));
}
function deleteAccessToken(response) {
    return response.clearCookie(config.security.accessTokenName, Object.assign(Object.assign({}, sharedCookieConfig), { maxAge: 0 }));
}
function deleteRefreshToken(response) {
    return response.clearCookie(config.security.refreshTokenName, Object.assign(Object.assign({}, sharedCookieConfig), { maxAge: 0 }));
}
export function setAuthCookie(response, token) {
    setRefreshToken(response, token.refreshToken);
    setAccessToken(response, token.accessToken);
}
export function clearCookie(response) {
    deleteAccessToken(response);
    deleteRefreshToken(response);
}
