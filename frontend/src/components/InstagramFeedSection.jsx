function formatPostDate(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getMediaLabel(post) {
  if (post.mediaProductType === 'REELS' || post.mediaType === 'VIDEO') return 'Reel / Video';
  if (post.mediaType === 'CAROUSEL_ALBUM') return 'Carousel';
  return 'Post';
}

export function InstagramFeedSection({ feed, loading, onRefresh }) {
  const profile = feed?.profile || {
    username: 'lowkeysupportfitness',
    name: 'LowKey Support Fitness',
    profilePictureUrl: '',
    followersCount: null,
    mediaCount: null,
    url: 'https://www.instagram.com/lowkeysupportfitness/',
  };
  const posts = Array.isArray(feed?.posts) ? feed.posts : [];
  const profileUrl = profile.url || 'https://www.instagram.com/lowkeysupportfitness/';

  return (
    <section id="instagram" className="section">
      <div className="container">
        <div className="section-top">
          <div>
            <span className="eyebrow">05 / Meta &amp; Instagram Live</span>
            <h2 className="section-heading">Latest From @lowkeysupportfitness</h2>
            <p className="section-lead">
              Directly synced with our official Instagram account via Meta Graph API—every workout reel, progress post,
              and studio update appears here automatically.
            </p>
          </div>
          <div className="ig-header-actions">
            {onRefresh && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={onRefresh}
                disabled={loading}
              >
                {loading ? 'Syncing…' : 'Sync Latest'}
              </button>
            )}
            <a href={profileUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
              Follow @{profile.username} ↗
            </a>
          </div>
        </div>

        <div className="ig-profile-bar">
          <div className="ig-profile-identity">
            <img
              src={profile.profilePictureUrl || '/images/logo-barbell-light.jpg'}
              alt={`${profile.name} Instagram avatar`}
              className="ig-avatar"
              referrerPolicy="no-referrer"
            />
            <div>
              <div className="ig-handle-row">
                <strong>@{profile.username}</strong>
                <span className={feed?.connected ? 'ig-live-pill' : 'badge'}>
                  {feed?.connected ? 'Meta Graph API Connected' : 'Official Instagram Page'}
                </span>
              </div>
              <div className="ig-profile-sub">
                {profile.name}
                {typeof profile.mediaCount === 'number' ? ` • ${profile.mediaCount} posts` : ''}
                {typeof profile.followersCount === 'number' ? ` • ${profile.followersCount} followers` : ''}
              </div>
            </div>
          </div>

          <a href={profileUrl} target="_blank" rel="noreferrer" className="ig-profile-link">
            Open Instagram Profile ↗
          </a>
        </div>

        {posts.length > 0 ? (
          <div className="cards-grid-3">
            {posts.map((post) => (
              <a
                key={post.id}
                href={post.permalink || profileUrl}
                target="_blank"
                rel="noreferrer"
                className="card ig-post-card"
              >
                <div className="ig-media-wrap">
                  {post.mediaType === 'VIDEO' && post.mediaUrl && !post.thumbnailUrl ? (
                    <video
                      src={post.mediaUrl}
                      className="ig-media-img"
                      muted
                      playsInline
                      preload="metadata"
                    />
                  ) : post.displayUrl ? (
                    <img
                      src={post.displayUrl}
                      alt={post.caption || `Instagram post by @${profile.username}`}
                      className="ig-media-img"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="coach-photo-fallback">IG</div>
                  )}
                  <span className="badge ig-media-badge">{getMediaLabel(post)}</span>
                </div>

                <div className="card-meta-row">
                  <span className="mono-muted">@{profile.username}</span>
                  <span className="mono-muted">{formatPostDate(post.timestamp)}</span>
                </div>

                <p className="card-desc ig-caption">
                  {post.caption || 'Latest update from LowKey Support Fitness.'}
                </p>

                <span className="ig-view-link">View on Instagram ↗</span>
              </a>
            ))}
          </div>
        ) : (
          <div className="card ig-empty-card">
            <h3 className="card-title">Follow Our Daily Gym Floor Updates</h3>
            <p className="card-desc">
              {loading
                ? 'Fetching recent Instagram posts from Meta Graph API...'
                : 'New workouts, member milestones, and reels posted on @lowkeysupportfitness sync here when the backend Meta connection is active.'}
            </p>
            <div>
              <a href={profileUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
                Visit @{profile.username} on Instagram ↗
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
