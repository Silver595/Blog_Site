export function parseVideo(value) {
  if (typeof value !== 'string' || value.length > 1024) return null;
  let data;
  try { data = JSON.parse(value); } catch { return null; }
  if (!data || typeof data !== 'object' || Object.keys(data).length !== 3) return null;
  const { provider, id, title } = data;
  if (provider !== 'youtube' || typeof id !== 'string' || id.length !== 11 || !/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
  if (typeof title !== 'string' || !title.trim() || title.length > 160 || /[\p{Cc}\p{Cf}<>]/u.test(title)) return null;
  return {
    title: title.trim(),
    embed: `https://www.youtube-nocookie.com/embed/${id}`,
    watch: `https://www.youtube.com/watch?v=${id}`,
  };
}
