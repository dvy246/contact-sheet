import { CONTACT_SHEET_PRESETS, COLLAGE_TEMPLATES, PRESET_STRUCTURAL_BASE } from './engine/templates';
import { $activePage, setActiveTemplate, setWorkspaceMode, updateLayoutConfig } from './store';

// Gallery links and sidebar clicks must produce the same state. Resolve only
// known IDs, never arbitrary layout settings from a URL.
export function chooseLayout(kind: 'preset' | 'collage', id: string): boolean {
  const choice = kind === 'preset'
    ? CONTACT_SHEET_PRESETS.find(item => item.id === id)
    : COLLAGE_TEMPLATES.find(item => item.id === id);
  if (!choice) return false;

  setWorkspaceMode(kind === 'preset' ? 'contact-sheet' : 'collage');
  setActiveTemplate(choice.id);
  updateLayoutConfig('config' in choice
    ? { ...PRESET_STRUCTURAL_BASE, ...choice.config }
    : { spacing: choice.defaultSpacing, margin: choice.defaultMargin });
  $activePage.set(0);
  return true;
}

export function openLayoutFragment(hash: string): boolean {
  const match = /^#workspace\/(preset|collage)\/([a-z0-9-]+)$/.exec(hash);
  return !!match && chooseLayout(match[1] === 'preset' ? 'preset' : 'collage', match[2]);
}
