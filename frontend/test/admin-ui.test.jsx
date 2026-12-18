import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import api from '../src/api/client';
import { getArtworks, getProductById } from '../src/api/services';
import { artworkFields, productFields, toApi, toForm } from '../src/components/admin/fields';
import AdminPage from '../src/pages/AdminPage';
import ContactPage from '../src/pages/ContactPage';

vi.mock('../src/api/client', async (importOriginal) => ({
  ...(await importOriginal()),
  isApiConfigured: true,
  default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));
vi.mock('../src/lib/prepareImage', () => ({
  prepareImage: vi.fn(async () => new Blob(['x'], { type: 'image/webp' })),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const open = (section) => render(
  <HelmetProvider><MemoryRouter initialEntries={[`/admin?section=${section}`]}><AdminPage /></MemoryRouter></HelmetProvider>,
);
const work = {
  id: 4, title: 'Quiet Study', status: 'available', price: 4200, category: 'drawing', year: 2026, medium: null,
  dimensions: null, description: null, display_order: 3, featured: false, image_url: '/media/uploads/a.webp',
};

describe('studio admin', () => {
  it('keeps every stored value when a record is opened and saved unchanged', () => {
    expect(toApi(artworkFields, toForm(artworkFields, work))).toMatchObject({ title: 'Quiet Study', price: 4200, display_order: 3, medium: '' });
    expect(toApi(artworkFields, toForm(artworkFields, { ...work, price: null })).price).toBeNull();
    const edition = { name: 'Tee', price: 480, stock: 0, colors: ['Sky', 'Bone'], sizes: [], category: 'Apparel', display_order: 1, featured: true };
    expect(toApi(productFields, toForm(productFields, edition))).toMatchObject({ stock: 0, colors: ['Sky', 'Bone'], sizes: [], featured: true });
  });

  it('asks for confirmation before marking a work as sold', async () => {
    api.get.mockResolvedValue({ data: [work] });
    api.patch.mockResolvedValue({ data: {} });
    open('artworks');
    fireEvent.click(await screen.findByRole('button', { name: 'Mark Quiet Study as sold' }));
    expect(api.patch).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Yes, it is sold' }));
    await waitFor(() => expect(api.patch).toHaveBeenCalledWith('/artworks/4', { status: 'sold' }));
    expect(api.get).toHaveBeenCalledWith('/artworks', { params: { include: 'private' } });
  });

  it('uploads the image first, then creates the work', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:preview');
    URL.revokeObjectURL = vi.fn();
    api.get.mockResolvedValue({ data: [] });
    api.post.mockImplementation(async (path) => ({ data: path === '/media' ? { image_url: '/media/uploads/new.webp' } : {} }));
    open('artworks');
    fireEvent.click(await screen.findByRole('button', { name: 'Add artwork' }));
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Morning' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Choose an image first.');

    fireEvent.change(screen.getByLabelText('Choose image'), { target: { files: [new File(['x'], 'a.jpg', { type: 'image/jpeg' })] } });
    await screen.findByAltText('Preview');
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(api.post).toHaveBeenCalledTimes(2));
    expect(api.post.mock.calls[1]).toEqual(['/artworks', expect.objectContaining({ title: 'Morning', price: null, image_url: '/media/uploads/new.webp' })]);
  });

  it('merges messages and inquiries and reports a failed load', async () => {
    const base = { name: 'Thandi', email: 't@example.com', message: 'Hello', status: 'new' };
    api.get.mockImplementation(async (path) => ({
      data: path === '/contacts'
        ? [{ ...base, id: 1, topic: 'commission', created_at: '2026-12-01' }]
        : [{ ...base, id: 1, subject: 'Inquiry about Quiet Study', created_at: '2026-12-02' }],
    }));
    open('inbox');
    const subjects = await screen.findAllByText(/Inquiry about|Commission inquiry/);
    expect(subjects.map((node) => node.textContent)).toEqual(['Inquiry about Quiet Study', 'Commission inquiry']);
    cleanup();
    api.get.mockRejectedValue(new Error('The server is down'));
    open('inbox');
    expect((await screen.findByRole('alert')).textContent).toBe('The server is down');
  });
});

describe('public site', () => {
  it('never brings back works the studio removed, but survives an outage', async () => {
    api.get.mockResolvedValue({ data: [] });
    expect(await getArtworks()).toEqual([]);
    api.get.mockRejectedValue({ response: { status: 404 } });
    expect(await getProductById('portrait-canvas-tote')).toBeNull();
    api.get.mockRejectedValue(new Error('offline'));
    expect((await getArtworks()).length).toBeGreaterThan(5);
    expect((await getProductById('portrait-canvas-tote')).name).toBe('Portrait Canvas Tote');
  });

  it('formats stored prices like the bundled catalogue', async () => {
    api.get.mockResolvedValue({ data: [work, { ...work, status: 'sold', price: null }, { ...work, price: null }] });
    expect((await getArtworks()).map((item) => item.price)).toEqual(['R 4,200.00', 'Private collection', 'Price on request']);
  });

  it('sends the hidden field, so the server can recognise bots', async () => {
    api.post.mockResolvedValue({ data: {} });
    const { container } = render(<HelmetProvider><MemoryRouter><ContactPage /></MemoryRouter></HelmetProvider>);
    fireEvent.change(container.querySelector('[name="referral_code"]'), { target: { value: 'spam' } });
    fireEvent.submit(container.querySelector('form'));
    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/contacts', expect.objectContaining({ referral_code: 'spam' })));
  });
});
