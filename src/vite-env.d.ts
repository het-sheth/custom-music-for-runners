/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_MINIMAX_API_KEY: string;
  readonly VITE_MINIMAX_MUSIC_API_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
