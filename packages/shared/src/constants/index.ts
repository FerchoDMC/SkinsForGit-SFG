export const APP_NAME = 'SFG';
export const APP_FULL_NAME = 'SkinsForGit';
export const APP_TAGLINE = 'Your Git. Your Style.';

export const DEFAULT_SERVER_PORT = 3001;
export const DEFAULT_SERVER_HOST = '127.0.0.1';

export const BUILTIN_THEMES = ['default', 'cyberpunk', 'matrix', 'minimal', 'jarvis', 'linux'] as const;
export type BuiltinTheme = (typeof BUILTIN_THEMES)[number];
