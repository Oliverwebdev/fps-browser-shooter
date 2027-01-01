import { expect, it } from 'vitest';
import { Lachen } from '../src/render/lachen';
import { GORE } from '../src/render/world';

it('Blut aus löscht die Stadtlachen und Sohlen und verhindert neue Spuren', () => {
  const alt = GORE.value;
  try {
    const l = new Lachen();
    const spur = () => {
      l.lache(1, 2, 0, 3, 1, 0, 1);
      l.schritt('links', 2, 0, 3, 0, true, 1, false, 1);
    };
    GORE.value = 1;
    spur();
    expect(l.tief(2, 0, 3)).toBe(true);
    GORE.value = 0;
    l.update(1);
    expect(l.tief(2, 0, 3)).toBe(false);
    spur();
    GORE.value = 1;
    l.update(2);
    l.schritt('links', 4, 0, 3, 0, true, 1);
    expect(l.tief(2, 0, 3)).toBe(false);
    expect(l.group.children.map(o => (o as import('three').InstancedMesh).count)).toEqual([0, 0]);
  } finally { GORE.value = alt; }
});
