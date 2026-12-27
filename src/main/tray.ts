import { Menu, Tray, nativeImage } from 'electron';

// 32x32 PNG: blue circle on transparent background.
const TRAY_ICON_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAY0lEQVR4nO3O2w0AIAxCUUd0JhfXCdTagq9Awvc9KWkvLZdarT8WhkMi8TACEXcjkPFlBCNuRjDjJsRRwI74ECGAAAIIIMAuRDd+BYCNmMaZCHOcgViOIxHuOAIRjnsh0PDXa7j/sStejVoXAAAAAElFTkSuQmCC';

export interface TrayActions {
  showOverlay: () => void;
  showSettings: () => void;
  quit: () => void;
}

export function createTray(actions: TrayActions): Tray {
  const tray = new Tray(nativeImage.createFromDataURL(TRAY_ICON_DATA_URL));
  tray.setToolTip('QuickLaunch');
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: 'Show Overlay', click: actions.showOverlay },
      { label: 'Settings', click: actions.showSettings },
      { type: 'separator' },
      { label: 'Quit', click: actions.quit },
    ]),
  );
  tray.on('click', actions.showOverlay);
  return tray;
}
