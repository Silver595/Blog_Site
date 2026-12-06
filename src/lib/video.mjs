export function parseVideo(value) {
  if (typeof value !== 'string' || value.length > 1024) return null;
  let data;
  try { data = JSON.parse(value); } catch { return null; }
  if (!data || typeof data !== 'object' || Array.isArray(data) ||
      Object.keys(data).some(key => !['provider', 'id', 'title', 'start', 'end'].includes(key))) return null;
  const { provider, id, title, start, end } = data;
  if (provider !== 'youtube' || typeof id !== 'string' || id.length !== 11 || !/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
  if (typeof title !== 'string' || !title.trim() || title.length > 160 || /[\p{Cc}\p{Cf}<>]/u.test(title)) return null;
  if (start !== undefined && (!Number.isSafeInteger(start) || start < 0)) return null;
  if (end !== undefined && (!Number.isSafeInteger(end) || end <= (start ?? 0))) return null;
  const timing = new URLSearchParams();
  if (start !== undefined) timing.set('start', String(start));
  if (end !== undefined) timing.set('end', String(end));
  return {
    title: title.trim(),
    embed: `https://www.youtube-nocookie.com/embed/${id}${timing.size ? `?${timing}` : ''}`,
    watch: `https://www.youtube.com/watch?v=${id}${start ? `&t=${start}s` : ''}`,
  };
}
