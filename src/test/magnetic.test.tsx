import { fireEvent, render, screen } from '@testing-library/react';
import Magnetic from '@/components/Magnetic';

describe('Magnetic', () => {
  it('moves its child toward the pointer and returns when the pointer leaves', () => {
    render(
      <Magnetic strength={0.5}>
        <button type="button">Magnetic child</button>
      </Magnetic>
    );

    const child = screen.getByRole('button', { name: 'Magnetic child' });
    const wrapper = child.parentElement!;
    wrapper.getBoundingClientRect = () =>
      ({ left: 100, top: 100, width: 100, height: 40, right: 200, bottom: 140, x: 100, y: 100, toJSON: () => ({}) });

    fireEvent.mouseMove(wrapper, { clientX: 150, clientY: 130 });
    expect(wrapper.style.transform).not.toBe('translate3d(0px, 0px, 0px)');

    fireEvent.mouseLeave(wrapper);
    expect(wrapper.style.transform).toMatch(/^translate3d\(0px, 0px, 0(px)?\)$/);
  });
});
