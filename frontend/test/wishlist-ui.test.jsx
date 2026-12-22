import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AuthContext from '../src/context/AuthContext';
import { WishlistProvider } from '../src/context/WishlistContext';
import { WishlistButton } from '../src/components/artwork/WishlistButton';
import api from '../src/api/client';
import { toast } from 'sonner';

vi.mock('../src/api/client', async (importOriginal) => ({
  ...(await importOriginal()),
  default: { get: vi.fn(), put: vi.fn(), delete: vi.fn() },
}));
vi.mock('sonner', () => ({ toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }) }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

const renderHeart = (user) => render(
  <AuthContext.Provider value={{ user, loading: false }}>
    <MemoryRouter>
      <WishlistProvider><WishlistButton slug="night-study" title="Night Study" /></WishlistProvider>
    </MemoryRouter>
  </AuthContext.Provider>,
);
const burst = (container) => container.querySelectorAll('[class*="spark"]').length;

describe('wishlist heart', () => {
  it('bursts when a work is really saved, then quietly releases on removal', async () => {
    api.get.mockResolvedValue({ data: [] });
    api.put.mockResolvedValue({});
    api.delete.mockResolvedValue({});
    const { container } = renderHeart({ id: 1 });

    fireEvent.click(await screen.findByRole('button', { name: 'Save Night Study to wishlist' }));
    const remove = await screen.findByRole('button', { name: 'Remove Night Study from wishlist' });
    expect(remove.getAttribute('aria-pressed')).toBe('true');
    expect(burst(container)).toBe(8);

    fireEvent.click(remove);
    await screen.findByRole('button', { name: 'Save Night Study to wishlist' });
    expect(burst(container)).toBe(0);
  });

  it('does not celebrate when a signed-out visitor taps it', async () => {
    const { container } = renderHeart(null);
    fireEvent.click(screen.getByRole('button', { name: 'Save Night Study to wishlist' }));
    await waitFor(() => expect(toast).toHaveBeenCalled());
    expect(burst(container)).toBe(0);
    expect(api.put).not.toHaveBeenCalled();
  });
});
