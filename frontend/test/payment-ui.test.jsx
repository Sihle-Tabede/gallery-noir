import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PaymentDialog } from '../src/components/shop/PaymentDialog';

vi.mock('../src/api/services', () => ({ submitInquiry: vi.fn() }));
vi.mock('sonner', () => ({ toast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }) }));
afterEach(cleanup);

describe('payment option', () => {
  it('says online payment is coming soon and offers an inquiry instead', async () => {
    render(<MemoryRouter><PaymentDialog itemTitle="Night Study" itemMeta="Oil on canvas" price="R 4 500" /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: /buy now/i }));
    expect(await screen.findByRole('heading', { name: 'Online payment is coming soon' })).toBeTruthy();
    expect(screen.getByText(/Night Study \(R 4 500\)/)).toBeTruthy();
    expect(screen.getByText(/No payment is taken/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Inquire to buy instead' }));
    expect(await screen.findByRole('button', { name: 'Send inquiry' })).toBeTruthy();
  });
});
