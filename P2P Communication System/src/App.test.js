import { FILE_TYPES, CHUNK_SIZE, FILE_TRANSFER_TIMEOUT, MAX_RETRIES } from './constants/fileTypes';

describe('P2P file transfer protocol constants', () => {
  test('defines distinct start, chunk, acknowledgement and completion events', () => {
    expect(FILE_TYPES.START).toBe('file-transfer-start');
    expect(FILE_TYPES.CHUNK).toBe('file-transfer-chunk');
    expect(FILE_TYPES.CHUNK_ACK).toBe('file-transfer-chunk-ack');
    expect(FILE_TYPES.END).toBe('file-transfer-end');
    expect(FILE_TYPES.TRANSFER_COMPLETE).toBe('file-transfer-complete');
  });

  test('uses bounded chunk sizes and retry timing', () => {
    expect(CHUNK_SIZE).toBe(16384);
    expect(FILE_TRANSFER_TIMEOUT).toBeGreaterThan(0);
    expect(MAX_RETRIES).toBeGreaterThan(0);
  });
});
