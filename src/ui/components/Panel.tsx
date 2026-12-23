// NEXUSWAVE-UI - a titled region of a page, and one that opens and closes.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { ReactNode } from "react";

/** A region named by its title, so a screen reader can list the regions and jump between them. `id` must be unique. */
export function Panel({ id, title, busy, children }: { id: string; title: string; busy?: boolean; children?: ReactNode }) {
  return (
    <section className="nx-panel" aria-labelledby={`${id}-title`} aria-busy={busy}>
      <h2 className="nx-title" id={`${id}-title`}>{title}</h2>
      {children}
    </section>
  );
}

/** A panel whose content is shown on request. It keeps no state: the program says whether it is open. */
export function DisclosurePanel(props: {
  id: string;
  title: string;
  open: boolean;
  onToggle: () => void;
  showText: string;
  hideText: string;
  children?: ReactNode;
}) {
  const { id, title, open, showText, hideText } = props;
  return (
    <Panel id={id} title={title}>
      {/* The description tells apart the many buttons called the same. */}
      <button type="button" aria-expanded={open} aria-describedby={`${id}-title`} onClick={props.onToggle}>
        {open ? hideText : showText}
      </button>
      {open ? props.children : null}
    </Panel>
  );
}
