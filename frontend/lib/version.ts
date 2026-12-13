import packageJson from "../package.json";

/**
 * Versão atual do PAE (ex.: "2.3.0"). Vem do package.json, que o Release Please
 * atualiza a cada release; não edite o número à mão.
 */
export const APP_VERSION = packageJson.version;

/** Página da Release desta versão no GitHub, com as notas de lançamento. */
export const RELEASE_NOTES_URL = `https://github.com/Flask-Web-Development/2026-grupo-11-brasilicio-gui-kaio/releases/tag/v${APP_VERSION}`;
