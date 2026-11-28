import type { LucideIcon } from 'lucide-react';
import { FileText, Layers, MapPin } from 'lucide-react';
import type { PredictionMode } from '@/types/api';

export type ModelCategory = 'text-only' | 'metadata';
export type ModelFamily = 'nusabert' | 'indobertweet';

export interface ModeConfig {
  id: PredictionMode;
  category: ModelCategory;
  label: string;
  shortLabel: string;
  description: string;
  icon: LucideIcon;
}

/** Display configuration for the three prediction configurations. */
export const MODES: Record<PredictionMode, ModeConfig> = {
  'text-only': {
    id: 'text-only',
    category: 'text-only',
    label: 'Text-Only Model',
    shortLabel: 'Text-Only',
    description: 'This model analyzes the input text without considering annotator metadata.',
    icon: FileText,
  },
  'metadata-full': {
    id: 'metadata-full',
    category: 'metadata',
    label: 'Full Metadata Model',
    shortLabel: 'Full Metadata',
    description: 'Combines the input text with the complete set of supported annotator metadata.',
    icon: Layers,
  },
  'metadata-domicile': {
    id: 'metadata-domicile',
    category: 'metadata',
    label: 'Domicile-Only Metadata Model',
    shortLabel: 'Domicile-Only',
    description: 'Combines the input text with the annotator domicile only.',
    icon: MapPin,
  },
};

export const METADATA_VARIANTS: PredictionMode[] = ['metadata-full', 'metadata-domicile'];
export const MODEL_FAMILIES: ModelFamily[] = [
  'indobertweet',
  'nusabert',
];

/**
 * Longer, realistic examples give the models more context than single short sentences.
 * They alternate between toxic and non-toxic content. Max length is MAX_TEXT_LENGTH (500).
 */
export const EXAMPLE_TEXTS: string[] = [
  'Dasar pejabat tidak tahu malu, kerjaannya cuma tidur di ruang rapat dan menghabiskan uang rakyat. Otak kalian itu ditaruh di mana sih? Rakyat susah cari makan, kalian malah sibuk pencitraan. Mending mundur saja kalau memang tidak becus bekerja!',
  'Terima kasih atas penjelasan debat semalam, sangat membantu saya memahami program masing-masing pasangan calon. Saya harap diskusi seperti ini terus diadakan supaya masyarakat bisa memilih berdasarkan visi dan misi, bukan karena ikut-ikutan atau kabar bohong di media sosial.',
  'Pendukung paslon sebelah memang goblok semua, dikasih makan gratis langsung nurut kayak kerbau dicucuk hidungnya. Orang-orang bodoh seperti kalian yang bikin negara ini tidak pernah maju. Pokoknya jangan harap bisa tenang kalau jagoan kalian sampai menang!',
  'Saya kurang setuju dengan kebijakan kenaikan harga BBM kali ini karena dampaknya terasa sekali bagi pedagang kecil seperti saya. Semoga pemerintah bisa mempertimbangkan bantuan yang tepat sasaran, dan kita sebagai warga tetap menyampaikan kritik dengan cara yang sopan dan santun.',
  'Kalau tidak setuju dengan pendapat orang lain, silakan sampaikan alasanmu dengan sopan. Perbedaan pilihan politik itu wajar, yang penting kita tetap saling menghormati dan tidak menyebarkan kebencian. Setelah pemilu selesai, kita semua tetap tetangga dan saudara sebangsa.',
];
