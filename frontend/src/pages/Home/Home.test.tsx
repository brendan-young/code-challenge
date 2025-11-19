import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import type { Socket } from 'socket.io-client';

import Home from './Home';

vi.mock('react-router', () => ({
  useNavigate: () => vi.fn()
}));

describe('pages/Home', () => {
  it('registers the user ID when clicking "Register ID"', () => {
    const emitMock = vi.fn();
    const socket = {
      connected: true,
      connect: vi.fn(),
      on: vi.fn(),
      off: vi.fn(),
      emit: emitMock
    } as unknown as Socket;

    render(<Home socket={socket} />);

    const userIdInput = screen.getByPlaceholderText(/enter your unique id/i);
    const registerButton = screen.getByRole('button', { name: /register id/i });

    fireEvent.change(userIdInput, { target: { value: 'user-123' } });
    fireEvent.click(registerButton);

    expect(emitMock).toHaveBeenCalledWith('register', 'user-123');
    expect(screen.getByText(/registered as "user-123"/i)).toBeTruthy();
  });
});
