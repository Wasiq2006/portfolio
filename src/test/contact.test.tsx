import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import ContactSection from '@/components/ContactSection';

vi.mock('@/hooks/useSoundEffects', () => ({
  playClick: vi.fn(),
  playHover: vi.fn(),
  playPop: vi.fn(),
  playSuccess: vi.fn(),
}));

const fill = (label: string, value: string) => {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
};

describe('ContactSection form', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sends the message through the form endpoint and resets the form', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: 'true' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<ContactSection />);
    fill('Your Name', 'Ada Lovelace');
    fill('Email Address', 'ada@example.com');
    fill('Message', 'Hello Wasiq');
    fireEvent.click(screen.getByRole('button', { name: /send email/i }));

    await waitFor(() => expect(screen.getByText(/message sent/i)).toBeInTheDocument());
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://formsubmit.co/ajax/wasiqmansoor2006@gmail.com');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toMatchObject({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      message: 'Hello Wasiq',
    });
    expect(screen.getByLabelText('Your Name')).toHaveValue('');
    expect(screen.getByLabelText('Email Address')).toHaveValue('');
    expect(screen.getByLabelText('Message')).toHaveValue('');
  });

  it('shows a direct email fallback when sending fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network')));

    render(<ContactSection />);
    fill('Your Name', 'Ada Lovelace');
    fill('Email Address', 'ada@example.com');
    fill('Message', 'Hello Wasiq');
    fireEvent.click(screen.getByRole('button', { name: /send email/i }));

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/could not be sent/i));
    expect(screen.getByRole('link', { name: /open email app/i })).toHaveAttribute(
      'href',
      'mailto:wasiqmansoor2006@gmail.com'
    );
  });

  it('rejects invalid input without making a request', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    render(<ContactSection />);
    fill('Your Name', 'Ada');
    fill('Email Address', 'not-an-email');
    fill('Message', 'Hello');
    fireEvent.click(screen.getByRole('button', { name: /send email/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/valid email/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
