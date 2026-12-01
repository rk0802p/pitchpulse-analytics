import React from 'react';
import { act, render, screen } from '@testing-library/react';
import App from './App';
import DataTable from './components/common/DataTable';
import StatCard from './components/common/StatCard';
import PlayerProfileView from './components/profile/PlayerProfileView';
import ComparisonMatrix from './components/compare/ComparisonMatrix';
import LeaderboardsView from './components/leaderboards/LeaderboardsView';
import SquadBrowserView from './components/squad/SquadBrowserView';
import DataManagementView from './components/data/DataManagementView';
import RadarChart from './components/charts/RadarChart';
import ShortlistDrawer from './components/common/ShortlistDrawer';

beforeEach(() => {
  window.localStorage.clear();
  window.location.hash = '';
  global.fetch = jest.fn((url) => {
    if (url.includes('/api/health')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ success: true, data: { status: 'healthy', dataset_ready: true } })
      });
    }
    if (url.includes('/api/seasons')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: [
            { id: '2024-2025', name: '2024/25 Regular Season', is_active: true, dataset_status: 'verified_historical' }
          ]
        })
      });
    }
    if (url.includes('/api/metadata')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: { season: '2024-2025', total_players: 2854, clubs_count: 96, total_goals: 4806, total_assists: 3429, total_minutes: 3459684 }
        })
      });
    }
    if (url.includes('/api/dashboard')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: {
            kpis: {
              total_players: 2854,
              total_clubs: 96,
              total_goals: 4806,
              total_assists: 3429,
              total_xg: 4870.2,
              total_xag: 3450.5,
              finishing_delta: -64.2,
              has_xg: true,
              has_progression: true,
            },
            top_scorers: [
              { id: 1, Player: 'Erling Haaland', Squad: 'Manchester City', Comp: 'eng Premier League', Gls: 25, xG: 22.4 },
            ],
            top_creators: [
              { id: 2, Player: 'Bukayo Saka', Squad: 'Arsenal', Comp: 'eng Premier League', Ast: 14, xAG: 12.1 },
            ],
            overperformers: [
              { id: 1, Player: 'Erling Haaland', Squad: 'Manchester City', Comp: 'eng Premier League', Pos: 'FW', Gls: 25, xG: 22.4, Gls_minus_xG: 2.6 },
            ],
            underperformers: [],
            progression_leaders: [
              { id: 2, Player: 'Bukayo Saka', Squad: 'Arsenal', Comp: 'eng Premier League', PrgC: 80, PrgP: 95 },
            ],
            scatter_data: [
              { id: 1, Player: 'Erling Haaland', Squad: 'Manchester City', Comp: 'eng Premier League', Pos: 'FW', Gls: 25, Ast: 3, xG: 22.4, xAG: 3.2, Gls_minus_xG: 2.6, Min: 2400 },
              { id: 2, Player: 'Bukayo Saka', Squad: 'Arsenal', Comp: 'eng Premier League', Pos: 'FW', Gls: 12, Ast: 14, xG: 10.5, xAG: 12.1, Gls_minus_xG: 1.5, Min: 2200 },
            ],
            scatter_medians: { xAG: 7.65, xG: 16.45 },
            league_efficiency: [
              {
                id: 'premier-league',
                raw_name: 'eng Premier League',
                name: 'Premier League',
                short_name: 'EPL',
                clubs_count: 20,
                players_count: 574,
                goals: 1115,
                assists: 810,
                xg: 1120.4,
                finishing_delta: -5.4,
                conversion_pct: 99.5,
                goals_per_club: 55.8,
                top_scorer: { id: 1, Player: 'Erling Haaland', Squad: 'Manchester City', Gls: 25 },
              },
            ],
            club_efficiency: [],
          },
        }),
      });
    }
    if (url.includes('/api/clubs/summary')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: [
            { squad: 'Arsenal', short_league: 'EPL', players_count: 25, goals: 69, xg: 64.2, finishing_delta: 4.8, avg_age: 25.4, top_scorer: { Player: 'Bukayo Saka', Gls: 12 } },
            { squad: 'Liverpool', short_league: 'EPL', players_count: 24, goals: 86, xg: 81.5, finishing_delta: 4.5, avg_age: 26.8, top_scorer: { Player: 'Mohamed Salah', Gls: 29 } },
          ]
        })
      });
    }
    if (url.includes('/api/players/compare')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: {
            season: '2024-2025',
            players: [
              { id: 1, Player: 'Erling Haaland', Squad: 'Man City', Pos: 'FW', Gls: 25, Ast: 3, xG: 22.4, xAG: 3.2, PrgC: 45, PrgP: 30, PrgR: 90, Min: 2400 },
              { id: 2, Player: 'Bukayo Saka', Squad: 'Arsenal', Pos: 'FW', Gls: 12, Ast: 14, xG: 10.5, xAG: 12.1, PrgC: 80, PrgP: 95, PrgR: 120, Min: 2200 }
            ],
            radar_percentiles: {
              'Erling Haaland': { Gls_90: 98, xG_90: 97, Ast_90: 42, xAG_90: 45, PrgC_90: 35, PrgP_90: 30 },
              'Bukayo Saka': { Gls_90: 82, xG_90: 79, Ast_90: 96, xAG_90: 95, PrgC_90: 94, PrgP_90: 92 },
            }
          }
        })
      });
    }
    if (url.includes('/api/players')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: [
            { id: 1, Player: 'Erling Haaland', Squad: 'Manchester City', Pos: 'FW', Gls: 25, Ast: 3, xG: 22.4, xAG: 3.2, PrgC: 45, PrgP: 30, PrgR: 90, Min: 2400, MP: 28 },
            { id: 2, Player: 'Bukayo Saka', Squad: 'Arsenal', Pos: 'FW', Gls: 12, Ast: 14, xG: 10.5, xAG: 12.1, PrgC: 80, PrgP: 95, PrgR: 120, Min: 2200, MP: 26 }
          ],
          pagination: { page: 1, limit: 25, total: 2, total_pages: 1 }
        })
      });
    }
    if (url.includes('/api/teams')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          data: ['Arsenal', 'Chelsea', 'Liverpool', 'Manchester City']
        })
      });
    }
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve({ success: true, data: [] })
    });
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

const flushAsyncEffects = async () => {
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, 0));
  });
};

test('renders PitchPulse editorial masthead, Shortlist button, and live executive overview layout', async () => {
  render(<App />);

  expect(screen.getAllByText(/PitchPulse/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/PitchPulse Analytics/i).length).toBeGreaterThan(0);
  expect(screen.getByText(/Statistical ledger of Europe's top 5 leagues/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Open Scout Shortlist/i })).toBeInTheDocument();

  expect(await screen.findByRole('heading', { name: /Top-League Efficiency Showcase/i })).toBeInTheDocument();
  expect(await screen.findByRole('heading', { name: /Attacking Output Matrix/i })).toBeInTheDocument();
  await flushAsyncEffects();
});

test('RadarChart omits untracked null dimensions with disclosure instead of imputing 50', () => {
  render(
    <RadarChart
      dimensions={[
        { key: 'Gls_90', label: 'Goals/90' },
        { key: 'xG_90', label: 'xG/90' },
        { key: 'Ast_90', label: 'Assists/90' },
        { key: 'xAG_90', label: 'xAG/90' },
        { key: 'PrgC_90', label: 'Carries/90' },
        { key: 'PrgP_90', label: 'Passes/90' },
      ]}
      series={[
        {
          name: 'Kylian Mbappé',
          values: { Gls_90: 99, xG_90: 97, Ast_90: 71, xAG_90: 80, PrgC_90: null, PrgP_90: null },
        },
      ]}
    />
  );

  expect(screen.getByText(/Untracked in this season/i)).toBeInTheDocument();
  expect(screen.getByText(/Carries\/90, Passes\/90/i)).toBeInTheDocument();
});

test('ShortlistDrawer renders saved players and tag filters', () => {
  render(
    <ShortlistDrawer
      isOpen={true}
      onClose={() => {}}
      shortlist={[
        {
          key: '2024-2025::1',
          id: 1,
          season: '2024-2025',
          Player: 'Lamine Yamal',
          Squad: 'Barcelona',
          Comp: 'es La Liga',
          Pos: 'FW',
          Age: 17,
          Min: 2800,
          Gls: 9,
          Ast: 13,
          xG: 8.4,
          xAG: 12.1,
          tag: 'Target',
          note: 'Priority wide creator',
        },
      ]}
    />
  );

  expect(screen.getByRole('dialog', { name: /Scout Shortlist Drawer/i })).toBeInTheDocument();
  expect(screen.getByText('Lamine Yamal')).toBeInTheDocument();
  expect(screen.getByDisplayValue('Priority wide creator')).toBeInTheDocument();
});

test('renders DataTable with custom title and density controls', () => {
  const dummyCols = [
    { key: 'Player', label: 'Player Name' },
    { key: 'Gls', label: 'Goals' }
  ];
  const dummyData = [
    { Player: 'Bukayo Saka', Gls: 12 }
  ];

  render(
    <DataTable
      columns={dummyCols}
      data={dummyData}
      title="Sample Statistical Ledger"
    />
  );

  expect(screen.getByText('Sample Statistical Ledger')).toBeInTheDocument();
  expect(screen.getByText('Bukayo Saka')).toBeInTheDocument();
  expect(screen.getByText('12')).toBeInTheDocument();
});

test('renders StatCard with sparkline and delta indicators', () => {
  render(
    <StatCard
      title="Leading Marksman"
      value={25}
      subtext="Erling Haaland (Man City)"
      delta={2.4}
      deltaType="positive"
      sparklineData={[10, 15, 20, 25]}
    />
  );

  expect(screen.getByText('Leading Marksman')).toBeInTheDocument();
  expect(screen.getByText('25')).toBeInTheDocument();
  expect(screen.getByText(/Erling Haaland/i)).toBeInTheDocument();
});

test('renders PlayerProfileView with complete dossier and 3 percentile groups', async () => {
  const dummyPlayer = {
    Player: 'Bukayo Saka',
    Squad: 'Arsenal',
    Pos: 'FW',
    Nation: 'ENG',
    Age: 23,
    Gls: 12,
    Ast: 14,
    xG: 10.5,
    xAG: 12.1,
    PrgC: 80,
    PrgP: 95,
    PrgR: 120,
    Min: 2200,
    MP: 26,
    CrdY: 3,
    CrdR: 0,
    '90s': 24.4
  };

  render(<PlayerProfileView player={dummyPlayer} />);
  expect(screen.getAllByText('Bukayo Saka').length).toBeGreaterThan(0);
  expect(screen.getByText(/Scoring Output/i)).toBeInTheDocument();
  expect(screen.getByText(/Chance Creation/i)).toBeInTheDocument();
  expect(screen.getByText(/Ball Progression/i)).toBeInTheDocument();
  await flushAsyncEffects();
});

test('renders ComparisonMatrix side by side with scouting verdict', async () => {
  const dummyPlayers = [
    { id: 1, Player: 'Erling Haaland', Squad: 'Man City', Pos: 'FW', Gls: 25, Ast: 3, xG: 22.4, xAG: 3.2, PrgC: 45, PrgP: 30, PrgR: 90, Min: 2400 },
    { id: 2, Player: 'Bukayo Saka', Squad: 'Arsenal', Pos: 'FW', Gls: 12, Ast: 14, xG: 10.5, xAG: 12.1, PrgC: 80, PrgP: 95, PrgR: 120, Min: 2200 }
  ];

  render(<ComparisonMatrix players={dummyPlayers} />);
  expect(screen.getByText(/Player Comparison/i)).toBeInTheDocument();
  expect(screen.getAllByText('Erling Haaland').length).toBeGreaterThan(0);
  expect(screen.getAllByText('Bukayo Saka').length).toBeGreaterThan(0);
  expect(screen.getByText(/Scouting Verdict/i)).toBeInTheDocument();
  await flushAsyncEffects();
});

test('renders LeaderboardsView with metric picker and podium', async () => {
  render(<LeaderboardsView activeSeason="2024-2025" />);
  expect(screen.getByText(/Continental League Podiums & Leaderboards/i)).toBeInTheDocument();
  expect(screen.getAllByText(/Goals/i).length).toBeGreaterThan(0);
  await flushAsyncEffects();
});

test('renders SquadBrowserView with league filter and club index', async () => {
  render(<SquadBrowserView activeSeason="2024-2025" />);
  expect(screen.getByText(/Squad Browser/i)).toBeInTheDocument();
  expect(screen.getByText(/Club Registry & First-Team Almanac/i)).toBeInTheDocument();
  await flushAsyncEffects();
});

test('renders DataManagementView with high-density archive table and validation checks', async () => {
  render(<DataManagementView activeSeason="2024-2025" />);
  expect(screen.getByText(/Dataset Registry/i)).toBeInTheDocument();
  expect(screen.getByText(/Historical Season Ledger/i)).toBeInTheDocument();
  expect(screen.getByText(/Validation Checks Explained/i)).toBeInTheDocument();
  expect(screen.getByText(/Dataset Changelog/i)).toBeInTheDocument();
  await flushAsyncEffects();
});

test('deep-linking to #explorer?season=2024-2025 renders Player Explorer without crashing', async () => {
  window.location.hash = '#explorer?season=2024-2025';
  render(<App />);
  expect(await screen.findByRole('heading', { name: /Player Explorer/i })).toBeInTheDocument();
  await flushAsyncEffects();
});
