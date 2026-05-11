/**
 * Kalıcı cache katmanı — disk + bellek hibrit
 *
 * - Bellek (NodeCache): Hızlı erişim, sunucu çalıştığı sürece
 * - Disk (.cache/ klasörü): Sunucu yeniden başlasa bile veriler korunur
 * - TTL: Varsayılan 30 dakika, API rate limit koruması
 * - API'ye gereksiz istek gitmez, cache süresi dolmadan disk'ten okunur
 */

import NodeCache from 'node-cache';
import fs from 'fs';
import path from 'path';

const CACHE_DIR = path.join(process.cwd(), '.cache', 'analytics');
const DEFAULT_TTL = 1800; // 30 dakika

// Bellek cache
const memCache = new NodeCache({ stdTTL: DEFAULT_TTL, checkperiod: 120, useClones: false });

// Disk cache klasörünü oluştur
function ensureCacheDir() {
  try {
    if (!fs.existsSync(CACHE_DIR)) {
      fs.mkdirSync(CACHE_DIR, { recursive: true });
    }
  } catch {
    // Yazma izni yoksa sessizce devam et
  }
}

function diskPath(key: string): string {
  // Dosya adı güvenli hale getir
  const safe = key.replace(/[^a-zA-Z0-9_-]/g, '_');
  return path.join(CACHE_DIR, `${safe}.json`);
}

interface DiskEntry<T> {
  data: T;
  expiresAt: number;
  createdAt: number;
}

// ─── Okuma ────────────────────────────────────────────────────────

export function getCached<T>(key: string): T | undefined {
  // 1. Önce bellekten dene
  const mem = memCache.get<T>(key);
  if (mem !== undefined) return mem;

  // 2. Disk'ten oku
  try {
    const filePath = diskPath(key);
    if (!fs.existsSync(filePath)) return undefined;

    const raw = fs.readFileSync(filePath, 'utf-8');
    const entry: DiskEntry<T> = JSON.parse(raw);

    // TTL kontrolü
    if (Date.now() > entry.expiresAt) {
      // Süresi dolmuş, sil
      try { fs.unlinkSync(filePath); } catch {}
      return undefined;
    }

    // Belleğe de yaz (kalan TTL ile)
    const remainingTtl = Math.floor((entry.expiresAt - Date.now()) / 1000);
    if (remainingTtl > 0) {
      memCache.set(key, entry.data, remainingTtl);
    }

    return entry.data;
  } catch {
    return undefined;
  }
}

// ─── Yazma ────────────────────────────────────────────────────────

export function setCache<T>(key: string, value: T, ttlSeconds?: number): void {
  const ttl = ttlSeconds ?? DEFAULT_TTL;

  // Belleğe yaz
  memCache.set(key, value, ttl);

  // Disk'e yaz
  try {
    ensureCacheDir();
    const entry: DiskEntry<T> = {
      data: value,
      expiresAt: Date.now() + ttl * 1000,
      createdAt: Date.now(),
    };
    fs.writeFileSync(diskPath(key), JSON.stringify(entry), 'utf-8');
  } catch {
    // Disk yazma hatası olursa sadece bellek cache çalışır
  }
}

// ─── Silme ────────────────────────────────────────────────────────

export function invalidateCache(key: string): void {
  memCache.del(key);
  try { fs.unlinkSync(diskPath(key)); } catch {}
}

export function flushCache(): void {
  memCache.flushAll();
  try {
    if (fs.existsSync(CACHE_DIR)) {
      const files = fs.readdirSync(CACHE_DIR);
      files.forEach((f) => {
        try { fs.unlinkSync(path.join(CACHE_DIR, f)); } catch {}
      });
    }
  } catch {}
}

// ─── İstatistikler ────────────────────────────────────────────────

export function getCacheStats(): {
  memoryKeys: number;
  diskFiles: number;
  memoryHits: number;
  memoryMisses: number;
} {
  const nodeStats = memCache.getStats();
  let diskFiles = 0;
  try {
    if (fs.existsSync(CACHE_DIR)) {
      diskFiles = fs.readdirSync(CACHE_DIR).length;
    }
  } catch {}

  return {
    memoryKeys: memCache.keys().length,
    diskFiles,
    memoryHits: nodeStats.hits,
    memoryMisses: nodeStats.misses,
  };
}
