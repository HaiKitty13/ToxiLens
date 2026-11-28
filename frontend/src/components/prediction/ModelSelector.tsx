import { FileText, Layers, MapPin, Users } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { METADATA_VARIANTS, MODES, type ModelCategory } from '@/config/modes';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import type { PredictionMode } from '@/types/api';

interface ModelSelectorProps {
  category: ModelCategory;
  onCategoryChange: (category: ModelCategory) => void;
  metadataVariant: PredictionMode;
  onVariantChange: (variant: PredictionMode) => void;
  disabled?: boolean;
}

export function ModelSelector({ category, onCategoryChange, metadataVariant, onVariantChange }: ModelSelectorProps) {
  const activeMode = MODES[category === 'text-only' ? 'text-only' : metadataVariant];
  const ActiveIcon = activeMode.icon;

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Model type</p>
        <SegmentedControl
          ariaLabel="Model type"
          value={category}
          onChange={onCategoryChange}
          options={[
            { value: 'text-only', label: 'Text-Only', icon: FileText },
            { value: 'metadata', label: 'Metadata-Based', icon: Users },
          ]}
        />
      </div>

      <AnimatePresence initial={false}>
        {category === 'metadata' && (
          <motion.div
            key="variant"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="space-y-1.5 pt-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Metadata variant</p>
              <SegmentedControl
                ariaLabel="Metadata variant"
                value={metadataVariant}
                onChange={onVariantChange}
                options={METADATA_VARIANTS.map((id) => ({
                  value: id,
                  label: MODES[id].shortLabel,
                  icon: id === 'metadata-full' ? Layers : MapPin,
                }))}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Announces the active model; re-animates on every change so the switch is noticeable. */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeMode.id}
          initial={{ opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
          className="flex items-start gap-3 rounded-lg border-l-4 border-brand bg-accent px-4 py-3"
          aria-live="polite"
        >
          <ActiveIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden />
          <p className="text-sm">
            <span className="text-xs font-semibold uppercase tracking-wider text-brand">Now using · </span>
            <span className="font-semibold">{activeMode.label}.</span>{' '}
            <span className="text-muted-foreground">{activeMode.description}</span>
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
