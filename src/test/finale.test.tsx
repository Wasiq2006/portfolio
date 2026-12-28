import { render, screen } from '@testing-library/react';
import Finale from '@/components/Finale';

describe('Finale', () => {
  it('shows Let\'s Connect with Connect highlighted and no thank-you or marquee', () => {
    const { container } = render(<Finale />);

    const heading = screen.getByRole('heading', { level: 2, name: "Let's Connect" });
    expect(heading).toBeInTheDocument();
    expect(screen.getByText('Connect')).toHaveClass('bg-foreground');
    expect(screen.queryByText(/thank you/i)).toBeNull();
    expect(container.querySelector('.animate-marquee')).toBeNull();
  });

  it('is the contact anchor target', () => {
    render(<Finale />);

    expect(document.getElementById('contact')).toBeInTheDocument();
  });
});
