import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'md' | 'lg';
}

export const Drawer: React.FC<DrawerProps> = ({ isOpen, onClose, title, children, footer, size = 'md' }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div
        className="absolute inset-0 bg-brand-950/45 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex sm:pl-10">
        <div className={`w-screen ${size === 'lg' ? 'max-w-2xl' : 'max-w-md'} bg-surface shadow-2xl flex flex-col animate-slide sm:rounded-l-[2rem]`}>
          <div className="px-6 pb-2 pt-6 flex items-center justify-between">
            {title && <h3 className="text-2xl font-medium tracking-tight">{title}</h3>}
            <button
              aria-label="Close"
              onClick={onClose}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-mist-100 hover:bg-action hover:text-on-action cursor-pointer ml-auto"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 px-6 py-6 overflow-y-auto">{children}</div>

          {footer && <div className="px-6 py-4 border-t border-mist-200">{footer}</div>}
        </div>
      </div>
    </div>
  );
};
