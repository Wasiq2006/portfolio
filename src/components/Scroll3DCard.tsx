import type { ReactNode } from 'react';

interface Scroll3DCardProps {
  children: ReactNode;
  className?: string;
}

const Scroll3DCard = ({ children, className = '' }: Scroll3DCardProps) => (
  <div className={`relative ${className}`} style={{ touchAction: 'pan-x pan-y' }}>
    {children}
  </div>
);

export default Scroll3DCard;
