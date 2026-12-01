/**
 * Centralized API client for Sports Analytics Dashboard.
 * Configurable via REACT_APP_API_URL environment variable.
 */

const getApiBaseUrl = () => {
  const envUrl = process.env.REACT_APP_API_URL;
  // Unified full-stack deployment serves both the React app and Express /api on the same origin.
  if (envUrl && (envUrl.startsWith('/') || /^https?:\/\//i.test(envUrl))) {
    return envUrl.replace(/\/+$/, '');
  }
  return '/api';
};

const API_BASE_URL = getApiBaseUrl();

export class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {})
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMsg = data?.error || data?.message || `HTTP error ${response.status}: ${response.statusText}`;
      throw new ApiError(errorMsg, response.status, data?.details);
    }

    return data;
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    if (err instanceof ApiError) {
      throw err;
    }
    // Network errors (e.g. server offline or CORS failure)
    throw new ApiError(
      `Unable to connect to the Analytics API at ${API_BASE_URL}. Ensure the backend server is running.`,
      0,
      err.message
    );
  }
}

export const api = {
  baseUrl: API_BASE_URL,

  getHealth: () => request('/health'),
  getMetadata: (season) => request(`/metadata${season ? `?season=${encodeURIComponent(season)}` : ''}`),
  getMetrics: () => request('/metrics'),

  // Multi-season storage endpoints
  getSeasons: () => request('/seasons'),
  getActiveSeason: () => request('/seasons/active'),
  setActiveSeason: (season) => request('/seasons/active', {
    method: 'POST',
    body: JSON.stringify({ season })
  }),
  getSeasonDetails: (id) => request(`/seasons/${encodeURIComponent(id)}`),
  getSeasonQuality: (id) => request(`/seasons/${encodeURIComponent(id)}/quality`),
  getSeasonPresets: () => request('/seasons/presets'),
  verifyBaseline: () => request('/seasons/baseline/verify'),
  importSeason: (formDataOrData) => {
    const isForm = typeof FormData !== 'undefined' && formDataOrData instanceof FormData;
    return request('/seasons/import', {
      method: 'POST',
      body: isForm ? formDataOrData : JSON.stringify(formDataOrData)
    });
  },

  getDashboard: (competition, season) => {
    const params = new URLSearchParams();
    if (competition) params.append('competition', competition);
    if (season) params.append('season', season);
    const qs = params.toString();
    return request(`/dashboard${qs ? `?${qs}` : ''}`);
  },

  getCompetitions: (season) => {
    const query = season ? `?season=${encodeURIComponent(season)}` : '';
    return request(`/competitions${query}`);
  },

  getTeams: (competition, season) => {
    const params = new URLSearchParams();
    if (competition) params.append('competition', competition);
    if (season) params.append('season', season);
    const qs = params.toString();
    return request(`/teams${qs ? `?${qs}` : ''}`);
  },

  getClubSummary: (competition, season) => {
    const params = new URLSearchParams();
    if (competition) params.append('competition', competition);
    if (season) params.append('season', season);
    const qs = params.toString();
    return request(`/clubs/summary${qs ? `?${qs}` : ''}`);
  },

  getPlayers: (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    const queryString = queryParams.toString();
    return request(`/players${queryString ? `?${queryString}` : ''}`);
  },

  getPlayer: (id, season) => {
    const query = season ? `?season=${encodeURIComponent(season)}` : '';
    return request(`/players/${encodeURIComponent(id)}${query}`);
  },

  getPlayerHistory: (playerId, params = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        if (Array.isArray(value)) {
          if (value.length > 0) queryParams.append(key, value.join(','));
        } else {
          queryParams.append(key, value);
        }
      }
    });
    const queryString = queryParams.toString();
    return request(`/players/${encodeURIComponent(playerId)}/history${queryString ? `?${queryString}` : ''}`);
  },

  comparePlayers: (playerIds, season) => {
    return request('/players/compare', {
      method: 'POST',
      body: JSON.stringify({ player_ids: playerIds, season })
    });
  },

  // Chart and Analytics Feature Endpoints
  getScatterChart: (params = {}, { signal } = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    const queryString = queryParams.toString();
    return request(`/charts/scatter${queryString ? `?${queryString}` : ''}`, { signal });
  },

  getScatterRange: (params = {}, { signal } = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') queryParams.append(key, value);
    });
    return request(`/charts/scatter/range?${queryParams.toString()}`, { signal });
  },

  getPlayerPercentiles: (playerId, params = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    const queryString = queryParams.toString();
    return request(`/players/${encodeURIComponent(playerId)}/percentiles${queryString ? `?${queryString}` : ''}`);
  },

  getSimilarPlayers: (playerId, params = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    const queryString = queryParams.toString();
    return request(`/players/${encodeURIComponent(playerId)}/similar${queryString ? `?${queryString}` : ''}`);
  },

  getPerformanceIndex: (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    const queryString = queryParams.toString();
    return request(`/leaderboards/index${queryString ? `?${queryString}` : ''}`);
  },

  getLeaderboards: (params = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });
    const queryString = queryParams.toString();
    return request(`/leaderboards${queryString ? `?${queryString}` : ''}`);
  }
};

export default api;
