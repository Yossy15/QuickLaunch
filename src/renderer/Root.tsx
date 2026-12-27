import { App } from './App';
import { Overlay } from './Overlay';

const view = new URLSearchParams(window.location.search).get('view');

export function Root() {
  return view === 'overlay' ? <Overlay /> : <App />;
}
