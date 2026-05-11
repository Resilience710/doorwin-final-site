"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

type PostData = {
  title: string;
  slug: string;
  description: string;
  date: string;
  category: string;
  locale: string;
  coverImage: string;
  middleImage: string;
  endImage: string;
  ogImage: string;
  tags: string;
  author: string;
  authorRole: string;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  translationKey: string;
  noIndex: boolean;
  content: string;
};

const EMPTY_POST: PostData = {
  title: "",
  slug: "",
  description: "",
  date: new Date().toISOString().split("T")[0],
  category: "Rehber",
  locale: "tr",
  coverImage: "",
  middleImage: "",
  endImage: "",
  ogImage: "",
  tags: "",
  author: "Doorwin Ekibi",
  authorRole: "Pencere & Kapı Uzmanları",
  seoTitle: "",
  seoDescription: "",
  canonicalUrl: "",
  translationKey: "",
  noIndex: false,
  content: "",
};

type ExistingPost = {
  slug: string;
  title: string;
  date: string;
  category: string;
  locale: string;
  translationKey?: string;
  noIndex?: boolean;
};

type ImageFieldName = "coverImage" | "middleImage" | "endImage";

type ImageUploadFieldProps = {
  field: ImageFieldName;
  label: string;
  hint: string;
  required?: boolean;
  value: string;
  uploadingField: ImageFieldName | null;
  onUpload: (field: ImageFieldName, file: File) => Promise<void>;
  onRemove: (field: ImageFieldName) => void;
};

function ImageUploadField({
  field,
  label,
  hint,
  required = false,
  value,
  uploadingField,
  onUpload,
  onRemove,
}: ImageUploadFieldProps) {
  const isUploading = uploadingField === field;

  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-1">
        {label} {required ? "*" : "(Opsiyonel)"}
      </label>
      <p className="text-xs text-gray-400 mb-2">{hint}</p>
      {value ? (
        <div className="rounded-xl border border-gray-200 p-3">
          <div className="flex items-center gap-3">
            <div className="relative h-20 w-20 overflow-hidden rounded-lg border border-gray-200">
              <Image src={value} alt={label} fill className="object-cover" sizes="80px" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500 truncate">{value}</p>
              <div className="flex gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => onRemove(field)}
                  className="text-xs text-red-500 font-semibold bg-transparent border-none cursor-pointer hover:underline"
                >
                  Kaldır
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <label className="flex min-h-[132px] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 px-4 py-5 text-center text-sm text-gray-500 transition-colors cursor-pointer hover:border-[#FF6B2C] hover:text-[#FF6B2C]">
          {isUploading ? (
            <span className="inline-block w-5 h-5 border-2 border-gray-300 border-t-[#FF6B2C] rounded-full animate-spin" />
          ) : (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              <span>Bilgisayardan foto sec</span>
              <span className="text-xs text-gray-400">JPEG, PNG, WebP veya AVIF, max 8 MB</span>
            </>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              await onUpload(field, file);
              e.target.value = "";
            }}
          />
        </label>
      )}
    </div>
  );
}

export default function AdminPanel() {
  const [authed, setAuthed] = useState(false);
  const [token, setToken] = useState("");
  const [currentUser, setCurrentUser] = useState<{ email: string } | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [post, setPost] = useState<PostData>(EMPTY_POST);
  const [uploadingField, setUploadingField] = useState<ImageFieldName | null>(null);
  const [uploadError, setUploadError] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [posts, setPosts] = useState<ExistingPost[]>([]);
  const [editMode, setEditMode] = useState(false);
  const [showUsers, setShowUsers] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{
    lastSync: string | null;
    lastStatus: string | null;
    snapshotAge: number | null;
    snapshotFresh: boolean;
    inflight: boolean;
  } | null>(null);
  const [syncBusy, setSyncBusy] = useState(false);
  const [syncMsg, setSyncMsg] = useState("");
  const [adminUsers, setAdminUsers] = useState<Array<{ id: string; email: string; created_at: string }>>([]);
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");

  function authHeaders(): Record<string, string> {
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  useEffect(() => {
    if (authed) {
      loadPosts();
      loadSyncStatus();
    }
  }, [authed]);

  async function loadSyncStatus() {
    try {
      const res = await fetch("/api/admin/sync", { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setSyncStatus(data.status);
      }
    } catch { /* ignore */ }
  }

  async function runSync() {
    setSyncBusy(true);
    setSyncMsg("Senkronize ediliyor...");
    try {
      const res = await fetch("/api/admin/sync", {
        method: "POST",
        headers: authHeaders(),
      });
      const data = await res.json();
      if (data.status === "completed") {
        setSyncMsg(`✓ ${data.recordsSynced} kayıt senkronize edildi (${(data.durationMs / 1000).toFixed(1)}s)`);
      } else {
        setSyncMsg(`Hata: ${data.error || "bilinmiyor"}`);
      }
      await loadSyncStatus();
    } catch (err) {
      setSyncMsg(`Ağ hatası: ${err instanceof Error ? err.message : "bilinmiyor"}`);
    } finally {
      setSyncBusy(false);
      setTimeout(() => setSyncMsg(""), 8000);
    }
  }

  function formatAge(ms: number | null): string {
    if (ms == null) return "—";
    const minutes = Math.floor(ms / 60000);
    if (minutes < 1) return "şimdi";
    if (minutes < 60) return `${minutes} dk önce`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} saat önce`;
    return `${Math.floor(hours / 24)} gün önce`;
  }

  async function loadPosts() {
    try {
      const res = await fetch("/api/admin/posts", { headers: authHeaders() });
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts || []);
      }
    } catch { /* ignore */ }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (res.ok) {
      const data = await res.json();
      setToken(data.token);
      setCurrentUser(data.user);
      setAuthed(true);
    } else {
      const err = await res.json().catch(() => ({}));
      setLoginError(err.error || "E-posta veya şifre hatalı");
    }
  }

  async function loadUsers() {
    const res = await fetch("/api/admin/users", { headers: authHeaders() });
    if (res.ok) {
      const data = await res.json();
      setAdminUsers(data.users || []);
    }
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify({ email: newUserEmail, password: newUserPassword }),
    });
    if (res.ok) {
      setNewUserEmail("");
      setNewUserPassword("");
      loadUsers();
    } else {
      const err = await res.json();
      alert(err.error || "Kullanıcı oluşturulamadı");
    }
  }

  async function handleDeleteUser(userId: string, email: string) {
    if (!confirm(`"${email}" kullanıcısını silmek istediğinize emin misiniz?`)) return;
    const res = await fetch(`/api/admin/users?id=${userId}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    if (res.ok) loadUsers();
  }

  function handleLogout() {
    setAuthed(false);
    setToken("");
    setCurrentUser(null);
    setEmail("");
    setPassword("");
  }

  function generateSlug(title: string) {
    return title
      .toLowerCase()
      .replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s")
      .replace(/ı/g, "i").replace(/ö/g, "o").replace(/ç/g, "c")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function updateField(field: keyof PostData, value: string) {
    setPost((p) => {
      const updated = { ...p, [field]: value };
      if (field === "title" && !editMode) {
        updated.slug = generateSlug(value);
      }
      if (field === "slug" && !editMode && !updated.translationKey) {
        updated.translationKey = value;
      }
      if (field === "coverImage" && (!p.ogImage || p.ogImage === p.coverImage)) {
        updated.ogImage = value;
      }
      return updated;
    });
  }

  async function handleImageUpload(field: ImageFieldName, file: File) {
    setUploadError("");
    setUploadingField(field);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
        headers: authHeaders(),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setUploadError(data.error || "Yukleme basarisiz.");
        return;
      }

      updateField(field, data.url);
    } catch {
      setUploadError("Yukleme sirasinda baglanti hatasi olustu.");
    } finally {
      setUploadingField(null);
    }
  }

  async function handleSave() {
    if (!post.title || !post.slug || !post.content || !post.coverImage) {
      alert("Baslik, slug, icerik ve kapak gorseli zorunludur");
      return;
    }

    setStatus("saving");
    try {
      const res = await fetch("/api/admin/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          ...post,
          ogImage: post.ogImage || post.coverImage,
        }),
      });
      if (res.ok) {
        setStatus("saved");
        setPost(EMPTY_POST);
        setUploadError("");
        setEditMode(false);
        loadPosts();
        setTimeout(() => setStatus("idle"), 3000);
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  async function handleEdit(slug: string) {
    const res = await fetch(`/api/admin/posts?slug=${slug}`, { headers: authHeaders() });
    if (res.ok) {
      const data = await res.json();
      setPost(data.post);
      setEditMode(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  async function handleDelete(slug: string) {
    if (!confirm(`"${slug}" yazısını silmek istediğinize emin misiniz?`)) return;
    const res = await fetch(`/api/admin/posts?slug=${slug}`, { method: "DELETE", headers: authHeaders() });
    if (res.ok) loadPosts();
  }

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <form onSubmit={handleLogin} className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-sm">
          <div className="flex justify-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-[#FF6B2C] flex items-center justify-center">
              <svg viewBox="0 0 36 36" fill="none" width="28" height="28">
                <path d="M9 10h18v16H9z" stroke="#fff" strokeWidth="2.2" />
                <line x1="18" y1="10" x2="18" y2="26" stroke="#fff" strokeWidth="1.8" />
                <line x1="9" y1="18" x2="27" y2="18" stroke="#fff" strokeWidth="1.8" />
              </svg>
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1 text-center">Doorwin Admin</h1>
          <p className="text-sm text-gray-400 text-center mb-6">Blog yönetim paneli</p>
          {loginError && (
            <div className="mb-4 px-4 py-2.5 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm font-medium">
              {loginError}
            </div>
          )}
          <input
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setLoginError(""); }}
            placeholder="E-posta"
            className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm mb-3 focus:border-[#FF6B2C] focus:ring-2 focus:ring-[#FF6B2C]/20 focus:outline-none"
            autoFocus
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setLoginError(""); }}
            placeholder="Şifre"
            className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm mb-4 focus:border-[#FF6B2C] focus:ring-2 focus:ring-[#FF6B2C]/20 focus:outline-none"
            required
          />
          <button type="submit" className="w-full py-3 rounded-lg bg-[#FF6B2C] text-white font-semibold hover:bg-[#E85A1E] transition-colors border-none cursor-pointer">
            Giriş Yap
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <h1 className="text-xl font-bold text-gray-900">Doorwin Admin</h1>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/dashboard"
            className="px-4 py-2 rounded-lg border border-[#3A86FF]/20 bg-[#3A86FF]/10 text-[#3A86FF] text-sm font-semibold hover:bg-[#3A86FF]/15 transition-colors"
            title="Analitik dashboard'a git"
          >
            Analitik Verileri
          </Link>
          {currentUser && (
            <span className="text-sm text-gray-500 hidden sm:inline">{currentUser.email}</span>
          )}
          <span className="text-sm text-gray-400">|</span>
          <span className="text-sm text-gray-500">{posts.length} yazı</span>
          <div className="flex items-center gap-2">
            <button
              onClick={runSync}
              disabled={syncBusy}
              className={`px-4 py-2 rounded-lg border text-sm font-semibold transition-colors bg-white cursor-pointer disabled:opacity-60 disabled:cursor-wait ${
                syncStatus?.snapshotFresh
                  ? "border-green-200 text-green-600 hover:border-green-400"
                  : "border-gray-200 text-gray-600 hover:border-[#FF6B2C] hover:text-[#FF6B2C]"
              }`}
              title={`Son sync: ${formatAge(syncStatus?.snapshotAge ?? null)} | Durum: ${syncStatus?.lastStatus ?? "henüz yok"}`}
            >
              {syncBusy ? (
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block w-3 h-3 border-2 border-gray-300 border-t-[#FF6B2C] rounded-full animate-spin" />
                  Senkronize ediliyor...
                </span>
              ) : (
                <>
                  {syncStatus?.snapshotFresh ? "✓ " : ""}Senkronize Et
                  {syncStatus?.snapshotAge !== null && syncStatus?.snapshotAge !== undefined && (
                    <span className="ml-1.5 text-xs text-gray-400">
                      ({formatAge(syncStatus.snapshotAge)})
                    </span>
                  )}
                </>
              )}
            </button>
            {syncMsg && (
              <span className={`text-xs font-semibold ${syncMsg.startsWith("✓") ? "text-green-600" : syncMsg.startsWith("Hata") ? "text-red-600" : "text-gray-500"}`}>
                {syncMsg}
              </span>
            )}
          </div>
          <button
            onClick={() => { setShowUsers(true); loadUsers(); }}
            className="px-4 py-2 rounded-lg border border-gray-200 text-gray-600 text-sm font-semibold hover:border-[#FF6B2C] hover:text-[#FF6B2C] transition-colors bg-white cursor-pointer"
            title="Admin kullanıcıları yönet"
          >
            Kullanıcılar
          </button>
          <button onClick={() => { setPost(EMPTY_POST); setEditMode(false); }} className="px-4 py-2 rounded-lg bg-[#FF6B2C] text-white text-sm font-semibold hover:bg-[#E85A1E] transition-colors border-none cursor-pointer">
            + Yeni Yazı
          </button>
          <button onClick={handleLogout} className="px-3 py-2 rounded-lg border border-gray-200 text-gray-500 text-sm font-semibold hover:border-red-300 hover:text-red-500 transition-colors bg-white cursor-pointer" title="Çıkış yap">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8">
        {/* Editor */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-6">
            {editMode ? "Yazıyı Düzenle" : "Yeni Blog Yazısı"}
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Başlık *</label>
              <input value={post.title} onChange={(e) => updateField("title", e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-[#FF6B2C] focus:outline-none" placeholder="Blog yazısı başlığı" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Slug *</label>
                <input value={post.slug} onChange={(e) => updateField("slug", e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-[#FF6B2C] focus:outline-none font-mono" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Tarih</label>
                <input type="date" value={post.date} onChange={(e) => updateField("date", e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-[#FF6B2C] focus:outline-none" />
              </div>
            </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Açıklama</label>
                <textarea value={post.description} onChange={(e) => updateField("description", e.target.value)} rows={2} className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-[#FF6B2C] focus:outline-none resize-none" placeholder="Kısa açıklama (SEO için)" />
              </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">SEO Başlık</label>
                <input
                  value={post.seoTitle}
                  onChange={(e) => updateField("seoTitle", e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-[#FF6B2C] focus:outline-none"
                  placeholder="Boşsa başlık kullanılır"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">SEO Açıklama</label>
                <input
                  value={post.seoDescription}
                  onChange={(e) => updateField("seoDescription", e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-[#FF6B2C] focus:outline-none"
                  placeholder="Boşsa açıklama kullanılır"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Kategori</label>
                <select value={post.category} onChange={(e) => updateField("category", e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-[#FF6B2C] focus:outline-none bg-white">
                  <option>Rehber</option>
                  <option>Sektör</option>
                  <option>İpucu</option>
                  <option>Haber</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Dil</label>
                <select value={post.locale} onChange={(e) => updateField("locale", e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-[#FF6B2C] focus:outline-none bg-white">
                  <option value="tr">Türkçe</option>
                  <option value="en">English</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Etiketler</label>
                <input value={post.tags} onChange={(e) => updateField("tags", e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-[#FF6B2C] focus:outline-none" placeholder="etiket1, etiket2" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Çeviri Anahtarı</label>
                <input
                  value={post.translationKey}
                  onChange={(e) => updateField("translationKey", e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-[#FF6B2C] focus:outline-none font-mono"
                  placeholder="Aynı yazının EN/TR sürümlerinde aynı olmalı"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Canonical URL</label>
                <input
                  value={post.canonicalUrl}
                  onChange={(e) => updateField("canonicalUrl", e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-[#FF6B2C] focus:outline-none"
                  placeholder="Opsiyonel tam URL"
                />
              </div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mt-7">
                <input
                  type="checkbox"
                  checked={post.noIndex}
                  onChange={(e) =>
                    setPost((current) => ({ ...current, noIndex: e.target.checked }))
                  }
                />
                Noindex
              </label>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Yazar</label>
                <input value={post.author} onChange={(e) => updateField("author", e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:border-[#FF6B2C] focus:outline-none" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <ImageUploadField
                field="coverImage"
                label="Kapak gorseli"
                hint="Yazinin en ustunde gorunur ve ayni zamanda sosyal paylasim gorseli olarak kullanilir."
                required
                value={post.coverImage}
                uploadingField={uploadingField}
                onUpload={handleImageUpload}
                onRemove={(field) => updateField(field, "")}
              />
              <ImageUploadField
                field="middleImage"
                label="Orta gorsel"
                hint="Yazi akisinda orta bolume otomatik yerlestirilir."
                value={post.middleImage}
                uploadingField={uploadingField}
                onUpload={handleImageUpload}
                onRemove={(field) => updateField(field, "")}
              />
              <ImageUploadField
                field="endImage"
                label="Alt gorsel"
                hint="Yazinin son kisimlarina otomatik yerlestirilir."
                value={post.endImage}
                uploadingField={uploadingField}
                onUpload={handleImageUpload}
                onRemove={(field) => updateField(field, "")}
              />
            </div>

            <p className="text-xs text-gray-400">
              Fotoğraflar yalnizca bilgisayardan dosya olarak yuklenir. Link girisi kullanilmiyor.
            </p>
            {uploadError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                {uploadError}
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">İçerik (MDX) *</label>
              <textarea
                value={post.content}
                onChange={(e) => updateField("content", e.target.value)}
                rows={20}
                className="w-full px-4 py-3 rounded-lg border border-gray-200 text-sm focus:border-[#FF6B2C] focus:outline-none resize-y font-mono leading-relaxed"
                placeholder={"## Alt Başlık\n\nParagraf metni...\n\n- Liste öğesi 1\n- Liste öğesi 2\n\n<CostTable ... />\n<CTABlock ... />"}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handleSave}
                disabled={status === "saving"}
                className="px-6 py-3 rounded-lg bg-[#FF6B2C] text-white font-semibold hover:bg-[#E85A1E] transition-colors border-none cursor-pointer disabled:opacity-50"
              >
                {status === "saving" ? "Kaydediliyor..." : editMode ? "Güncelle" : "Yayınla"}
              </button>
              {editMode && (
                <button onClick={() => { setPost(EMPTY_POST); setEditMode(false); }} className="px-6 py-3 rounded-lg border border-gray-200 text-gray-600 font-semibold hover:border-gray-400 transition-colors bg-white cursor-pointer">
                  İptal
                </button>
              )}
              {status === "saved" && <span className="flex items-center text-green-600 text-sm font-semibold">Kaydedildi!</span>}
              {status === "error" && <span className="flex items-center text-red-500 text-sm font-semibold">Hata oluştu</span>}
            </div>
          </div>
        </div>

        {/* Posts list */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 h-fit lg:sticky lg:top-[80px]">
          <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">Mevcut Yazılar</h3>
          {posts.length === 0 ? (
            <p className="text-sm text-gray-400">Henüz yazı yok</p>
          ) : (
            <div className="space-y-3">
              {posts.map((p) => (
                <div key={p.slug} className="p-3 rounded-lg border border-gray-100 hover:border-gray-300 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-gray-900 truncate">{p.title}</h4>
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                        <span>{p.date}</span>
                        <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 font-medium">{p.category}</span>
                        <span className="uppercase font-bold">{p.locale}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button onClick={() => handleEdit(p.slug)} className="text-xs text-[#FF6B2C] font-semibold hover:underline bg-transparent border-none cursor-pointer">Düzenle</button>
                    <button onClick={() => handleDelete(p.slug)} className="text-xs text-red-500 font-semibold hover:underline bg-transparent border-none cursor-pointer">Sil</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── User Management Modal ── */}
      {showUsers && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowUsers(false)} />
          <div className="relative bg-white rounded-xl max-w-xl w-full p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-gray-900">Admin Kullanıcıları</h3>
              <button onClick={() => setShowUsers(false)} className="text-gray-400 hover:text-gray-600 bg-transparent border-none cursor-pointer">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>

            {/* Add new user */}
            <form onSubmit={handleCreateUser} className="p-4 rounded-lg bg-gray-50 border border-gray-200 mb-4">
              <h4 className="text-sm font-bold text-gray-700 mb-3">Yeni kullanıcı ekle</h4>
              <div className="space-y-2">
                <input
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="E-posta"
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-[#FF6B2C] focus:outline-none"
                  required
                />
                <input
                  type="password"
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  placeholder="Şifre (en az 8 karakter)"
                  minLength={8}
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-[#FF6B2C] focus:outline-none"
                  required
                />
                <button type="submit" className="w-full px-4 py-2 rounded-lg bg-[#FF6B2C] text-white text-sm font-semibold hover:bg-[#E85A1E] transition-colors border-none cursor-pointer">
                  Kullanıcı Ekle
                </button>
              </div>
            </form>

            {/* List of users */}
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-gray-700 mb-2">Mevcut kullanıcılar ({adminUsers.length})</h4>
              {adminUsers.length === 0 ? (
                <p className="text-sm text-gray-400">Kullanıcı bulunamadı</p>
              ) : (
                adminUsers.map((u) => (
                  <div key={u.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-200">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-gray-900 truncate">{u.email}</div>
                      <div className="text-xs text-gray-400">
                        Oluşturuldu: {new Date(u.created_at).toLocaleDateString("tr-TR")}
                      </div>
                    </div>
                    {u.email !== currentUser?.email && (
                      <button
                        onClick={() => handleDeleteUser(u.id, u.email)}
                        className="text-xs text-red-500 font-semibold hover:underline bg-transparent border-none cursor-pointer ml-3"
                      >
                        Sil
                      </button>
                    )}
                    {u.email === currentUser?.email && (
                      <span className="text-xs text-gray-400 ml-3">(siz)</span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
