import { ENV } from '../config/env.js';
import { sendJson } from '../middleware/http.js';

const CACHE_TTL_MS = 5 * 60 * 1000;
let cachedFeed = null;
let cachedAt = 0;

function normalizeMediaItem(item) {
  const isVideo = item.media_type === 'VIDEO' || item.media_product_type === 'REELS';
  return {
    id: item.id,
    caption: item.caption || '',
    mediaType: item.media_type || 'IMAGE',
    mediaProductType: item.media_product_type || 'FEED',
    mediaUrl: item.media_url || '',
    thumbnailUrl: item.thumbnail_url || '',
    displayUrl: item.media_type === 'VIDEO' ? item.thumbnail_url || item.media_url || '' : item.media_url || '',
    permalink: item.permalink || `https://www.instagram.com/${ENV.META_IG_USERNAME}/`,
    timestamp: item.timestamp || null,
    isReel: item.media_product_type === 'REELS' || isVideo,
  };
}

function buildFallbackPayload(reason = '') {
  const username = ENV.META_IG_USERNAME || 'lowkeysupportfitness';
  return {
    connected: false,
    reason,
    profile: {
      id: ENV.META_IG_ACCOUNT_ID || '',
      username,
      name: 'LowKey Support Fitness',
      profilePictureUrl: '',
      followersCount: null,
      mediaCount: null,
      url: `https://www.instagram.com/${username}/`,
    },
    posts: [],
    fetchedAt: new Date().toISOString(),
  };
}

export async function getInstagramFeed(_req, res, url) {
  const forceRefresh = url?.searchParams?.get('refresh') === '1';
  const rawLimit = Number(url?.searchParams?.get('limit') || 6);
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.trunc(rawLimit), 1), 12) : 6;

  if (!ENV.META_IG_ACCESS_TOKEN || !ENV.META_IG_ACCOUNT_ID) {
    sendJson(res, 200, buildFallbackPayload('Meta Instagram credentials are not configured on this server.'));
    return;
  }

  const now = Date.now();
  if (!forceRefresh && cachedFeed && now - cachedAt < CACHE_TTL_MS) {
    sendJson(res, 200, {
      ...cachedFeed,
      posts: cachedFeed.posts.slice(0, limit),
      cached: true,
    });
    return;
  }

  const baseUrl = `https://graph.facebook.com/${ENV.META_GRAPH_VERSION}/${ENV.META_IG_ACCOUNT_ID}`;
  const tokenParam = encodeURIComponent(ENV.META_IG_ACCESS_TOKEN);
  const profileUrl = `${baseUrl}?fields=id,username,name,profile_picture_url,followers_count,media_count&access_token=${tokenParam}`;
  const mediaUrl = `${baseUrl}/media?fields=id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp&limit=12&access_token=${tokenParam}`;

  try {
    const [profileRes, mediaRes] = await Promise.all([fetch(profileUrl), fetch(mediaUrl)]);
    if (!profileRes.ok || !mediaRes.ok) {
      const errBody = await (!profileRes.ok ? profileRes : mediaRes).text();
      let errMsg = `Meta API returned status ${!profileRes.ok ? profileRes.status : mediaRes.status}`;
      try {
        const parsed = JSON.parse(errBody);
        if (parsed?.error?.message) errMsg = parsed.error.message;
      } catch {
        // ignore JSON parse errors
      }
      throw new Error(errMsg);
    }

    const profileData = await profileRes.json();
    const mediaData = await mediaRes.json();
    const username = profileData.username || ENV.META_IG_USERNAME || 'lowkeysupportfitness';

    const payload = {
      connected: true,
      profile: {
        id: profileData.id || ENV.META_IG_ACCOUNT_ID,
        username,
        name: profileData.name || 'LowKey Support Fitness',
        profilePictureUrl: profileData.profile_picture_url || '',
        followersCount: typeof profileData.followers_count === 'number' ? profileData.followers_count : null,
        mediaCount: typeof profileData.media_count === 'number' ? profileData.media_count : null,
        url: `https://www.instagram.com/${username}/`,
      },
      posts: Array.isArray(mediaData?.data) ? mediaData.data.map(normalizeMediaItem) : [],
      fetchedAt: new Date().toISOString(),
    };

    cachedFeed = payload;
    cachedAt = now;

    sendJson(res, 200, {
      ...payload,
      posts: payload.posts.slice(0, limit),
      cached: false,
    });
  } catch (error) {
    if (cachedFeed) {
      sendJson(res, 200, {
        ...cachedFeed,
        posts: cachedFeed.posts.slice(0, limit),
        stale: true,
      });
      return;
    }
    sendJson(res, 200, buildFallbackPayload(error.message || 'Unable to reach Meta Graph API'));
  }
}
