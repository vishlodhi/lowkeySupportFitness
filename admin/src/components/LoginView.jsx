import { ENV_API_BASE, IS_LOCALHOST } from '../utils/apiClient';

export function LoginView({
  email,
  password,
  customApiUrl,
  authError,
  onEmailChange,
  onPasswordChange,
  onCustomApiUrlChange,
  onSubmit,
}) {
  return (
    <div className="login-shell">
      <form className="login-card" onSubmit={onSubmit}>
        <div className="brand-row">
          <div className="brand-mark">
            <img
              src="/images/logo-barbell-light.jpg"
              alt="LowKey Support Fitness"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          <div>
            <div className="brand-title">LowKey Support Fitness</div>
            <div className="brand-sub">By Vishal Lodhi • Admin</div>
          </div>
        </div>

        <p className="muted" style={{ margin: 0 }}>
          Sign in to manage members, trial leads, training schedules, and studio settings.
        </p>

        {authError && <div className="alert">{authError}</div>}

        <div className="field">
          <label htmlFor="admin-email">Admin ID / Email</label>
          <input
            id="admin-email"
            type="text"
            required
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder="vishallodhi@lowkeyfitness.com"
          />
        </div>

        <div className="field">
          <label htmlFor="admin-pass">Password</label>
          <input
            id="admin-pass"
            type="password"
            required
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            placeholder="Enter admin password"
          />
        </div>

        {!ENV_API_BASE && !IS_LOCALHOST && (
          <div className="field">
            <label htmlFor="admin-api-url">Backend API URL (Render)</label>
            <input
              id="admin-api-url"
              type="url"
              required
              value={customApiUrl}
              onChange={(e) => onCustomApiUrlChange(e.target.value)}
              placeholder="https://your-service.onrender.com"
            />
          </div>
        )}

        <button type="submit" className="btn btn-primary">
          Sign In to Dashboard
        </button>
      </form>
    </div>
  );
}
