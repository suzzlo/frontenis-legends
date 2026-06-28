import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useAppStore } from './store/useAppStore';
import { DashboardPage } from './pages/DashboardPage';
import { SessionsPage } from './pages/SessionsPage';
import { NewSessionPage } from './pages/NewSessionPage';
import { SessionDetailPage } from './pages/SessionDetailPage';
import { StandingsPage } from './pages/StandingsPage';
import { StatsIndexPage } from './pages/StatsIndexPage';
import { ChampionshipStatsPage } from './pages/ChampionshipStatsPage';
import { PlayerStatsPage } from './pages/PlayerStatsPage';
import { AdminPage } from './pages/AdminPage';

export default function App() {
  const store = useAppStore();

  if (store.loading) {
    return (
      <div className="min-h-svh bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-bounce inline-block">🎾</div>
          <p className="text-slate-400">Cargando...</p>
        </div>
      </div>
    );
  }

  if (store.error) {
    return (
      <div className="min-h-svh bg-slate-900 flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-red-400 mb-2 font-semibold">Error de conexión</p>
          <p className="text-slate-500 text-sm mb-1">{store.error}</p>
          <p className="text-slate-600 text-xs mb-4">Configura Firebase en el archivo .env</p>
          <button
            onClick={store.refetchAll}
            className="mt-4 bg-green-600 text-white px-6 py-2 rounded-xl"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardPage store={store} />} />
        <Route path="/sessions" element={<SessionsPage store={store} />} />
        <Route path="/sessions/new" element={
          <NewSessionPage
            store={store}
            addSession={store.addSession}
            addMatchesBatch={store.addMatchesBatch}
          />
        } />
        <Route path="/sessions/:id" element={
          <SessionDetailPage
            store={store}
            removeSession={store.removeSession}
            removeMatch={store.removeMatch}
          />
        } />
        <Route path="/standings" element={<StandingsPage store={store} />} />
        <Route path="/stats" element={<StatsIndexPage store={store} />} />
        <Route path="/stats/championship/:id" element={<ChampionshipStatsPage store={store} />} />
        <Route path="/stats/player/:id" element={<PlayerStatsPage store={store} />} />
        <Route path="/admin" element={
          <AdminPage
            store={store}
            addPlayer={store.addPlayer}
            updatePlayer={store.updatePlayer}
            removePlayer={store.removePlayer}
            addChampionship={store.addChampionship}
            updateChampionship={store.updateChampionship}
            activateChampionship={store.activateChampionship}
          />
        } />
      </Routes>
    </BrowserRouter>
  );
}
