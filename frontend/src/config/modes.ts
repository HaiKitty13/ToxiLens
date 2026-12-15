import type { LucideIcon } from 'lucide-react';
import { Vote } from 'lucide-react';

export interface ModelConfig {
  label: string;
  shortLabel: string;
  description: string;
  icon: LucideIcon;
}

/** The single model served by ToxiLens: the best model of the research. */
export const ACTIVE_MODEL: ModelConfig = {
  label: 'IndoBERTweet · Selected Metadata',
  shortLabel: 'Selected Metadata',
  description:
    'The best model from this research. It reads the text together with a political-preference group and predicts how annotators from that group would label it.',
  icon: Vote,
};

/**
 * Longer, realistic examples give the model more context than single short sentences.
 * They alternate between toxic and non-toxic content. Max length is MAX_TEXT_LENGTH (500).
 */
export const EXAMPLE_TEXTS: string[] = [
  'Dasar pejabat tidak tahu malu, kerjaannya cuma tidur di ruang rapat dan menghabiskan uang rakyat. Otak kalian itu ditaruh di mana sih? Rakyat susah cari makan, kalian malah sibuk pencitraan. Mending mundur saja kalau memang tidak becus bekerja!',
  'Terima kasih atas penjelasan debat semalam, sangat membantu saya memahami program masing-masing pasangan calon. Saya harap diskusi seperti ini terus diadakan supaya masyarakat bisa memilih berdasarkan visi dan misi, bukan karena ikut-ikutan atau kabar bohong di media sosial.',
  'Pendukung paslon sebelah memang goblok semua, dikasih makan gratis langsung nurut kayak kerbau dicucuk hidungnya. Orang-orang bodoh seperti kalian yang bikin negara ini tidak pernah maju. Pokoknya jangan harap bisa tenang kalau jagoan kalian sampai menang!',
  'Saya kurang setuju dengan kebijakan kenaikan harga BBM kali ini karena dampaknya terasa sekali bagi pedagang kecil seperti saya. Semoga pemerintah bisa mempertimbangkan bantuan yang tepat sasaran, dan kita sebagai warga tetap menyampaikan kritik dengan cara yang sopan dan santun.',
  'Kalau tidak setuju dengan pendapat orang lain, silakan sampaikan alasanmu dengan sopan. Perbedaan pilihan politik itu wajar, yang penting kita tetap saling menghormati dan tidak menyebarkan kebencian. Setelah pemilu selesai, kita semua tetap tetangga dan saudara sebangsa.',
];
