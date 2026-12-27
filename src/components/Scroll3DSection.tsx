import type { ReactNode } from 'react';

interface Scroll3DSectionProps {
  children: ReactNode;
  className?: string;
}

const Scroll3DSection = ({ children, className = '' }: Scroll3DSectionProps) => (
  <div className={`w-full ${className}`}>{children}</div>
);

export default Scroll3DSection;
