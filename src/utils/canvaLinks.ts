// Etsy mağazanız ve yönetim paneliniz için Canva'da oluşturulan gerçek tasarım/şablon bağlantıları.
// Canva'da tasarımlar açılıp "Paylaş" -> "Şablon Bağlantısı" veya doğrudan paylaşım linki olarak kullanılır.

export interface CanvaTemplateItem {
  id: string;
  title: string;
  category: string;
  size: string;
  description: string;
  canvaUrl: string; // Gerçek Canva şablon linki
}

export const CANVA_TEMPLATES: Record<string, CanvaTemplateItem> = {
  wedding: {
    id: "wedding",
    title: "Düğün & Romantik Masa Kartı",
    category: "Düğün & Nişan",
    size: "5x7 inç (Standart Dikey Masa Kartı)",
    description: "Zarif adaçayı ve keten beji tonlarında, romantik serif tipografili, QR kod alanlı profesyonel düğün kartı.",
    canvaUrl: "https://canva.link/zfcebqz2w8ywi0h",
  },
  starter: {
    id: "starter",
    title: "Başlangıç & Parti Masa Kartı",
    category: "Parti & Doğum Günü",
    size: "5x7 inç (Standart Dikey Masa Kartı)",
    description: "Doğum günleri ve kutlamalar için sıcak pastel şeftali tonlarında, neşeli ve modern masa kartı.",
    canvaUrl: "https://canva.link/i1v0kunqbck9j2p",
  },
  newyear: {
    id: "newyear",
    title: "Yılbaşı & Kutlama Masa Kartı",
    category: "Yılbaşı & Parti",
    size: "5x7 inç (Standart Dikey Masa Kartı)",
    description: "Yeni yıl kutlamaları ve kış partileri için pudra mavisi, kar parıltısı efektli QR kodlu masa kartı.",
    canvaUrl: "https://canva.link/ojyjqviv1riamza",
  },
  corporate: {
    id: "corporate",
    title: "Kurumsal Etkinlik & Zirve Masa Kartı",
    category: "Kurumsal & Kongre",
    size: "5x7 inç (Standart Dikey Masa Kartı)",
    description: "Kongre, lansman ve zirveler için net beyaz zemin, tok siyah tipografi ve şirket logosu yer tutuculu kurumsal kart.",
    canvaUrl: "https://canva.link/5nwx2gff2hzix40",
  },
};
