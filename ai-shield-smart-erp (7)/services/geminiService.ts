
// Implementation of missing service functions for ERP analysis and AI chat
import { GoogleGenAI } from "@google/genai";
import { Product, FinanceRecord, BusinessSummary, ExternalFactors } from '../types';

const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

// AI Insight Generator for Dashboard
export const generateAIInsight = async (
  products: Product[],
  finance: FinanceRecord[],
  summary: BusinessSummary
) => {
  const prompt = `
    Aşağıdaki ERP verilerini analiz et ve bir yönetici özeti çıkar:
    - Stok durumu: ${JSON.stringify(products)}
    - Son Finans Kayıtları: ${JSON.stringify(finance.slice(-5))}
    - AI Shield Tasarrufu: ${summary.ai_shield_tasarrufu_TL} TL
    - Toplam Kasa: ${summary.toplam_kasa} TL
    
    Lütfen profesyonel, aksiyon odaklı ve kısa bir analiz yap. Reklam tasarruflarının bütçeye etkisini vurgula.
  `;

  try {
    if (!ai) {
      return "DEMO MODU: Gemini API anahtarı bulunamadı. Lütfen .env dosyasını kontrol edin. (Sistem verileri güvenli)";
    }
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Analiz şu an oluşturulamıyor. Lütfen verileri manuel kontrol edin.";
  }
};

// Fix: Added missing mockChat function for Assistant.tsx
export const mockChat = async (message: string) => {
  try {
    if (!ai) {
      return "Demo Modu: API anahtarı eksik olduğu için şu an sadece önceden tanımlı yanıtlar verebiliyorum.";
    }
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: message,
      config: {
        systemInstruction: "Sen AI SHIELD ERP asistanısın. Kullanıcılara işletme verileri, stok yönetimi, finans ve reklam güvenliği konularında yardımcı oluyorsun. Yanıtların profesyonel, Türkçe ve kısa olsun."
      }
    });
    return response.text || "Bir hata oluştu, lütfen tekrar deneyin.";
  } catch (error) {
    console.error("Chat Error:", error);
    return "Şu an cevap veremiyorum. Lütfen daha sonra tekrar deneyin.";
  }
};

// Fix: Added missing performLocalAnalysis function for SalesForecast.tsx
export const performLocalAnalysis = (products: Product[], factors: ExternalFactors) => {
  return products.map(p => {
    const boost = factors.beklenen_trafik_artisi_yuzde / 100;
    const tahmin = Math.round(p.gecen_ay_satis * (1 + boost));
    const oneri = Math.max(0, tahmin - p.mevcut_stok);
    return {
      id: p.id,
      ad: p.ad,
      tahmin_satis: tahmin,
      siparis_oneri: oneri,
      durum: oneri > 0 ? 'KRİTİK' : 'STABİL'
    };
  });
};

// Fix: Added missing getInsightReport function for SalesForecast.tsx
export const getInsightReport = (forecast: any[], summary: BusinessSummary) => {
  const tasarrufOrani = Math.round((summary.ai_shield_tasarrufu_TL / summary.toplam_reklam_butcesi_TL) * 100);
  return {
    yonetici_ozeti: `AI SHIELD koruması sayesinde reklam bütçenizde %${tasarrufOrani} verimlilik artışı sağlandı. Bu durum, önümüzdeki dönemde talepte belirgin bir artış beklediğimizi gösteriyor. Reklam sahtekarlığının önlenmesi, doğrudan gerçek müşteri trafiğine dönüşmektedir.`,
    aksiyon_onerileri: [
      "Kritik stok uyarısı veren ürünler için 48 saat içinde tedarik emri oluşturulmalıdır.",
      "Tasarruf edilen reklam bütçesinin %40'ı, yüksek dönüşümlü ürünlerin kampanyalarına aktarılmalıdır.",
      "Artan trafik yükünü karşılamak için müşteri destek hattı kapasitesi gözden geçirilmelidir."
    ]
  };
};

// Yerel Analiz Motoru (Hızlı Hesaplamalar İçin)
export const calculateDemand = (p: Product, boost: number) => {
  const estimated = Math.round(p.gecen_ay_satis * (1 + boost / 100));
  return {
    tahmin: estimated,
    oneri: Math.max(0, estimated - p.mevcut_stok)
  };
};
