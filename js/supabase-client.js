/* =====================================================================
   THE AFTAB ARCHIVE — SUPABASE CLIENT (VISITOR AUTH + OWNER STUDIO + REALTIME)
   ===================================================================== */
window.ArchiveBackend = (() => {
  let sb = null;

  function isConfigured() {
    const cfg = window.ARCHIVE_CONFIG || {};
    return Boolean(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);
  }

  function getClient() {
    if (sb) return sb;
    if (!isConfigured()) return null;
    if (window.supabase && typeof window.supabase.createClient === 'function') {
      const cfg = window.ARCHIVE_CONFIG;
      sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
      return sb;
    }
    return null;
  }

  /* ---------- AUTH (BOTH VISITORS & OWNER) ---------- */
  async function getSession() {
    const client = getClient();
    if (!client) return null;
    const { data } = await client.auth.getSession();
    return data?.session || null;
  }

  async function signUpVisitor(name, email, password) {
    const client = getClient();
    if (!client) return { localOnly: true };
    return await client.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } }
    });
  }

  async function signIn(email, password) {
    const client = getClient();
    if (!client) return { localOnly: true };
    return await client.auth.signInWithPassword({ email, password });
  }

  async function signOut() {
    const client = getClient();
    if (client) await client.auth.signOut();
  }

  /* ---------- ESSAYS ---------- */
  async function fetchPublicEssays() {
    const client = getClient();
    if (!client) return [];
    const { data, error } = await client
      .from('archive_articles')
      .select('*')
      .eq('visibility', 'public')
      .order('created_at', { ascending: false });
    if (error || !data) return [];
    return data.map(row => ({
      id: row.id,
      title: row.title,
      category: row.category,
      status: row.status || 'Personal perspective',
      date: (row.created_at || '').slice(0, 10),
      description: row.description || '',
      credit: row.credit || '',
      body: row.body || '',
      universal: Boolean(row.is_universal),
      ai_approved: row.ai_approved !== false
    }));
  }

  async function publishEssay(payload) {
    const client = getClient();
    if (!client) return { localOnly: true, data: payload };
    const { data, error } = await client
      .from('archive_articles')
      .insert([{
        title: payload.title,
        category: payload.category,
        status: payload.status,
        description: payload.description,
        credit: payload.credit,
        body: payload.body,
        visibility: payload.visibility,
        ai_approved: payload.ai_approved
      }])
      .select()
      .single();
    return { data, error };
  }

  /* ---------- MEDIA STORAGE ---------- */
  async function uploadMedia(file, folder) {
    const client = getClient();
    if (!client) return { localOnly: true, publicUrl: URL.createObjectURL(file) };
    const bucket = window.ARCHIVE_CONFIG.STORAGE_BUCKET || 'archive-media';
    const cleanName = `${folder}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const { error } = await client.storage.from(bucket).upload(cleanName, file, { upsert: false });
    if (error) return { error };
    const { data } = client.storage.from(bucket).getPublicUrl(cleanName);
    return { publicUrl: data.publicUrl };
  }

  /* ---------- VOICE & GALLERY ---------- */
  async function fetchVoiceEpisodes() {
    const client = getClient();
    if (!client) return [];
    const { data, error } = await client
      .from('voice_entries')
      .select('*')
      .order('created_at', { ascending: false });
    if (error || !data) return [];
    return data.map(r => ({
      id: r.id,
      title: r.title,
      category: r.category,
      duration: r.duration || '00:00',
      date: (r.created_at || '').slice(0, 10),
      audioUrl: r.media_url || '',
      mediaType: r.media_type || 'audio',
      desc: 'Aftab Khan · Published Recording',
      transcript: r.transcript || ''
    }));
  }

  async function publishVoice(payload) {
    const client = getClient();
    if (!client) return { localOnly: true, data: payload };
    const { data, error } = await client
      .from('voice_entries')
      .insert([{
        title: payload.title,
        category: payload.category,
        duration: payload.duration,
        media_url: payload.audioUrl,
        media_type: payload.mediaType,
        transcript: payload.transcript
      }])
      .select()
      .single();
    return { data, error };
  }

  async function fetchGalleryItems() {
    const client = getClient();
    if (!client) return [];
    const { data, error } = await client
      .from('gallery_items')
      .select('*')
      .order('created_at', { ascending: false });
    if (error || !data) return [];
    return data.map(r => ({
      id: r.id,
      file: r.image_url,
      remoteUrl: r.image_url,
      artType: 'deepfield',
      title: r.title,
      category: r.category || 'Cosmology',
      credit: r.credit || 'The Aftab Archive',
      desc: r.caption || ''
    }));
  }

  async function publishGallery(payload) {
    const client = getClient();
    if (!client) return { localOnly: true, data: payload };
    const { data, error } = await client
      .from('gallery_items')
      .insert([{
        title: payload.title,
        category: payload.category,
        caption: payload.desc,
        credit: payload.credit || '',
        image_url: payload.remoteUrl
      }])
      .select()
      .single();
    return { data, error };
  }

  /* ---------- TWO-WAY LIVE CHAT (CONNECT WITH AK) ---------- */
  async function fetchMyThread(userId) {
    const client = getClient();
    if (!client || !userId) return null;
    const { data, error } = await client
      .from('chat_messages')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });
    if (error) return null;
    return data || [];
  }

  async function sendVisitorMessage(msg) {
    const client = getClient();
    if (!client) return { localOnly: true };
    const { data, error } = await client
      .from('chat_messages')
      .insert([{
        user_id: msg.userId,
        visitor_name: msg.name,
        visitor_email: msg.email,
        message: msg.text,
        sender: 'visitor'
      }])
      .select()
      .single();
    return { data, error };
  }

  function subscribeToThread(userId, onChange) {
    const client = getClient();
    if (!client || !userId) return null;
    return client
      .channel('thread-' + userId)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'chat_messages',
        filter: `user_id=eq.${userId}`
      }, () => onChange())
      .subscribe();
  }

  /* ---------- ADMIN INBOX ---------- */
  async function fetchAllMessages() {
    const client = getClient();
    if (!client) return null;
    const { data, error } = await client
      .from('chat_messages')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return null;
    return data || [];
  }

  async function sendAdminReply(targetUserId, targetName, targetEmail, replyText) {
    const client = getClient();
    if (!client) return { localOnly: true };
    const { data, error } = await client
      .from('chat_messages')
      .insert([{
        user_id: targetUserId,
        visitor_name: targetName,
        visitor_email: targetEmail,
        message: replyText,
        sender: 'admin'
      }])
      .select()
      .single();
    return { data, error };
  }

  return {
    isConfigured,
    getSession,
    signUpVisitor,
    signIn,
    signOut,
    fetchPublicEssays,
    publishEssay,
    uploadMedia,
    fetchVoiceEpisodes,
    publishVoice,
    fetchGalleryItems,
    publishGallery,
    fetchMyThread,
    sendVisitorMessage,
    subscribeToThread,
    fetchAllMessages,
    sendAdminReply
  };
})();
