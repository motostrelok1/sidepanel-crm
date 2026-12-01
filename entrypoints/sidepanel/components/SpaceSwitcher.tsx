import { useState } from 'react';
import type { Space } from '../types';

interface Props {
  spaces: Space[];
  activeId: string;
  onSelect: (id: string) => void;
  onCreate: (name: string) => void;
}

export default function SpaceSwitcher({ spaces, activeId, onSelect, onCreate }: Props) {
  const [open, setOpen] = useState(false);
  const active = spaces.find((s) => s.id === activeId) ?? spaces[0];

  const createSpace = () => {
    const name = window.prompt('Название пространства:');
    if (name && name.trim()) {
      onCreate(name.trim());
      setOpen(false);
    }
  };

  return (
    <div className="space-switcher">
      <button className="space-current" onClick={() => setOpen((o) => !o)}>
        <span className="space-dot" style={{ background: active.color }} />
        <span className="space-name">{active.name}</span>
        <span className="space-chevron">{open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <>
          <div className="space-backdrop" onClick={() => setOpen(false)} />
          <div className="space-menu">
            {spaces.map((space) => (
              <button
                key={space.id}
                className={
                  'space-item' + (space.id === activeId ? ' is-active' : '')
                }
                onClick={() => {
                  onSelect(space.id);
                  setOpen(false);
                }}
              >
                <span className="space-dot" style={{ background: space.color }} />
                <span className="space-name">{space.name}</span>
                {space.id === activeId && <span className="space-check">✓</span>}
              </button>
            ))}
            <button className="space-item space-new" onClick={createSpace}>
              + Новое пространство
            </button>
          </div>
        </>
      )}
    </div>
  );
}
