/** Bildirim kuralları motoru — gerçek verilere göre otomatik uyarılar */

import type { AnalyticsData, Notification, NotificationType } from '@/types/analytics';

interface NotificationRule {
  type: NotificationType;
  check: (data: AnalyticsData) => { triggered: boolean; message: string };
}

const rules: NotificationRule[] = [
  {
    type: 'DOWNLOAD_SPIKE',
    check: (data) => {
      const today = data.downloads.today;
      const yesterday = data.downloads.previousPeriod.today;
      const change = yesterday > 0 ? ((today - yesterday) / yesterday) * 100 : 0;
      return {
        triggered: change > 20,
        message: `Bugünkü indirmeler düne göre %${change.toFixed(0)} arttı (${today} indirme).`,
      };
    },
  },
  {
    type: 'REVENUE_SPIKE',
    check: (data) => {
      const change = data.revenue.monthlyGrowthRate;
      return {
        triggered: change > 15,
        message: `Aylık gelir geçen aya göre %${change.toFixed(0)} arttı.`,
      };
    },
  },
  {
    type: 'RATING_DROP',
    check: (data) => {
      return {
        triggered: data.reviews.averageRating > 0 && data.reviews.averageRating < 4.0,
        message: `Ortalama puan ${data.reviews.averageRating.toFixed(1)} seviyesine düştü.`,
      };
    },
  },
  {
    type: 'BAD_REVIEW',
    check: (data) => {
      // Son 3 günde gelen kötü yorumları kontrol et
      const threeDaysAgo = new Date();
      threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
      const badReviews = data.reviews.recentReviews.filter(
        (r) => r.rating <= 2 && new Date(r.date) >= threeDaysAgo
      );
      return {
        triggered: badReviews.length > 0,
        message: `Son 3 günde ${badReviews.length} olumsuz yorum (1-2 yıldız) geldi.`,
      };
    },
  },
  {
    type: 'MILESTONE',
    check: (data) => {
      const achieved = data.growth.milestones.filter((m) => m.achieved);
      const latest = achieved[achieved.length - 1];
      return {
        triggered: !!latest,
        message: latest ? `${latest.label} toplam indirme hedefine ulaşıldı!` : '',
      };
    },
  },
  {
    type: 'ANOMALY',
    check: (data) => {
      // İndirmelerde ani düşüş kontrolü
      const today = data.downloads.today;
      const yesterday = data.downloads.previousPeriod.today;
      const drop = yesterday > 0 ? ((yesterday - today) / yesterday) * 100 : 0;
      return {
        triggered: drop > 50 && yesterday > 3,
        message: `Bugünkü indirmeler düne göre %${drop.toFixed(0)} düştü (${yesterday} → ${today}).`,
      };
    },
  },
];

const TITLES: Record<NotificationType, string> = {
  DOWNLOAD_SPIKE: 'İndirme Artışı',
  REVENUE_SPIKE: 'Gelir Artışı',
  RATING_DROP: 'Puan Düşüşü Uyarısı',
  BAD_REVIEW: 'Olumsuz Yorum',
  MILESTONE: 'Hedefe Ulaşıldı!',
  ANOMALY: 'Anormallik Tespit Edildi',
};

export function evaluateNotifications(data: AnalyticsData): Notification[] {
  const notifications: Notification[] = [];

  rules.forEach((rule) => {
    try {
      const result = rule.check(data);
      if (result.triggered && result.message) {
        notifications.push({
          id: `notif-${rule.type}-${Date.now()}`,
          type: rule.type,
          title: TITLES[rule.type],
          message: result.message,
          isRead: false,
          createdAt: new Date().toISOString(),
        });
      }
    } catch {
      // Kural hatası olursa sessizce geç
    }
  });

  return notifications;
}
