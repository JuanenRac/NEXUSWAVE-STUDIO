// NEXUSWAVE-STUDIO - a part that needs a sign in: a shield with a lock beside the words that say who may see it.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

export function Locked({ children }: { children: string }) {
  return (
    <div className="nx-locked">
      <svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true">
        <circle className="nx-locked-orbit" cx="32" cy="32" r="30" />
        <path className="nx-locked-shield" d="M32 9l19 7v14c0 12-8 20-19 25-11-5-19-13-19-25V16z" />
        <path className="nx-locked-lock" d="M24 30h16v12H24zM27 30v-4a5 5 0 0 1 10 0v4M32 35v3" />
      </svg>
      <p>{children}</p>
    </div>
  );
}
