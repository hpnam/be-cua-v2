import { useState } from 'react';
import { Crown, Flower2, Glasses, Lamp, Sparkles, Star, Sun } from 'lucide-react';
import { ACCESSORIES, MASCOTS } from '../data/assets';
import { MascotId } from '../types/game';

interface MascotBadgeProps {
  mascotId: MascotId;
  accessoryId?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-10 h-10 rounded-full',
  md: 'w-16 h-16 rounded-2xl',
  lg: 'w-24 h-24 rounded-3xl',
  xl: 'w-32 h-32 rounded-3xl',
};

const ACCESSORY_POS = {
  sm: 'w-4 h-4 -top-1 -right-1',
  md: 'w-6 h-6 -top-1.5 -right-1.5',
  lg: 'w-8 h-8 -top-2 -right-2',
  xl: 'w-9 h-9 -top-2.5 -right-2.5',
};

export function AccessoryIcon({
  iconKey,
  className = 'w-4 h-4',
}: {
  iconKey: string;
  className?: string;
}) {
  switch (iconKey) {
    case 'crown':
      return <Crown className={className} />;
    case 'star':
      return <Star className={className} />;
    case 'flower':
      return <Flower2 className={className} />;
    case 'glasses':
      return <Glasses className={className} />;
    case 'lantern':
      return <Lamp className={className} />;
    case 'non_la':
      return <Sun className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

export function MascotBadge({
  mascotId,
  accessoryId,
  size = 'md',
  className = '',
}: MascotBadgeProps) {
  const [imgError, setImgError] = useState(false);
  const mascot = MASCOTS[mascotId];
  const accessory = accessoryId ? ACCESSORIES.find((a) => a.id === accessoryId) : null;

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      <div
        className={`${SIZE_CLASSES[size]} overflow-hidden border border-[#e6e3db] bg-[#faf9f5] flex items-center justify-center`}
      >
        {!imgError ? (
          <img
            src={mascot.image}
            alt={`Bạn đồng hành ${mascot.name}`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span
            className="font-display font-bold text-white text-lg w-full h-full flex items-center justify-center"
            style={{ backgroundColor: mascot.fallbackColor }}
          >
            {mascot.name.charAt(0)}
          </span>
        )}
      </div>

      {accessory && (
        <span
          title={`Phụ kiện: ${accessory.name}`}
          className={`absolute ${ACCESSORY_POS[size]} rounded-full bg-white border border-[#e6e3db] shadow-sm flex items-center justify-center`}
          style={{ color: accessory.badgeColor }}
        >
          <AccessoryIcon
            iconKey={accessory.iconKey}
            className={size === 'sm' ? 'w-2.5 h-2.5' : size === 'md' ? 'w-3.5 h-3.5' : 'w-4 h-4'}
          />
        </span>
      )}
    </div>
  );
}
