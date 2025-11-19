import { describe, it, expect, vi } from 'vitest';

// Capture the Socket.IO "connection" handler without starting a real server.
const connectionHandlers: Array<(socket: any) => void> = [];
const listenMock = vi.fn();

vi.mock('http', () => ({
  default: {
    createServer: vi.fn(() => ({
      listen: listenMock
    }))
  }
}));

vi.mock('socket.io', () => ({
  Server: vi.fn().mockImplementation(() => ({
    on: (event: string, handler: (socket: any) => void) => {
      if (event === 'connection') {
        connectionHandlers.push(handler);
      }
    },
    to: vi.fn().mockReturnThis(),
    emit: vi.fn()
  }))
}));

describe('backend/server socket handlers', () => {
  it('emits "user_not_found" when connect_request targets an unknown user', async () => {
    // Import server.ts after mocks so we don't start a real HTTP server.
    await import('./server');

    expect(connectionHandlers.length).toBeGreaterThan(0);
    const handleConnection = connectionHandlers[0];

    const eventHandlers: Record<string, (payload?: any) => void> = {};
    const emit = vi.fn();

    const fakeSocket = {
      id: 'socket-1',
      data: {},
      on: (event: string, handler: (payload?: any) => void) => {
        eventHandlers[event] = handler;
      },
      emit
    };

    handleConnection(fakeSocket);

    eventHandlers.connect_request?.('missing-user-id');

    expect(emit).toHaveBeenCalledWith('user_not_found');
  });
});
