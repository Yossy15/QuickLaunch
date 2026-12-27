import path from 'node:path';
import { Menu, Tray, nativeImage } from 'electron';

export interface TrayActions {
  showOverlay: () => void;
  showSettings: () => void;
  quit: () => void;
}

export function createTray(actions: TrayActions): Tray {
  const iconPath = path.join(__dirname, '../../assets/tray-icon.png');
  const icon = nativeImage.createFromPath(iconPath);
  const tray = new Tray(icon.isEmpty() ? nativeImage.createEmpty() : icon);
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
