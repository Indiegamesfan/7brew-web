import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Game } from './components/Game';
import { Practice } from './components/Practice';
import { Menu } from './components/Menu';
import { Recipes } from './components/Recipes';
import { RecipeEditor } from './components/RecipeEditor';
import { ShiftSelect } from './components/ShiftSelect';
import { ShiftComplete } from './components/ShiftComplete';
import { ShiftFailed } from './components/ShiftFailed';
import { Settings } from './components/Settings';

function App() {
  return (
    <HashRouter>
      <div className="app-container">
        <Routes>
          <Route path="/" element={<Menu />} />
          <Route path="/shift-select" element={<ShiftSelect />} />
          <Route path="/game" element={<Game />} />
          <Route path="/shift-complete" element={<ShiftComplete />} />
          <Route path="/shift-failed" element={<ShiftFailed />} />
          <Route path="/practice" element={<Practice />} />
          <Route path="/recipes" element={<Recipes />} />
          <Route path="/editor" element={<RecipeEditor />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </HashRouter>
  );
}

export default App;
