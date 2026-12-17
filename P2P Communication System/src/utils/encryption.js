const ITERATIONS = 310000;

function toBase64(bytes) {
    let binary = '';
    new Uint8Array(bytes).forEach(value => { binary += String.fromCharCode(value); });
    return btoa(binary);
}

function fromBase64(value) {
    const binary = atob(value);
    return Uint8Array.from(binary, char => char.charCodeAt(0));
}

async function deriveKey(passphrase, salt, usages) {
    if (typeof passphrase !== 'string' || passphrase.length < 12) {
        throw new Error('Use a shared passphrase of at least 12 characters.');
    }
    const material = await crypto.subtle.importKey(
        'raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']
    );
    return crypto.subtle.deriveKey(
        { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
        material,
        { name: 'AES-GCM', length: 256 },
        false,
        usages
    );
}

// Passphrase-based AES-GCM helper. The chat UI does not currently call this helper;
// peers must exchange the same strong passphrase through a separate trusted channel.
export const encryptMessage = async (message, passphrase) => {
    if (!globalThis.crypto?.subtle) throw new Error('Web Crypto is required for message encryption.');
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(passphrase, salt, ['encrypt']);
    const plaintext = new TextEncoder().encode(JSON.stringify(message));
    const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext);
    return JSON.stringify({ version: 1, salt: toBase64(salt), iv: toBase64(iv), ciphertext: toBase64(encrypted) });
};

export const decryptMessage = async (encryptedMessage, passphrase) => {
    if (!globalThis.crypto?.subtle) throw new Error('Web Crypto is required for message decryption.');
    const envelope = JSON.parse(encryptedMessage);
    if (!envelope || envelope.version !== 1 || !envelope.salt || !envelope.iv || !envelope.ciphertext) {
        throw new Error('Unsupported or invalid encrypted message.');
    }
    const salt = fromBase64(envelope.salt);
    const iv = fromBase64(envelope.iv);
    const key = await deriveKey(passphrase, salt, ['decrypt']);
    const plaintext = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv }, key, fromBase64(envelope.ciphertext)
    );
    return JSON.parse(new TextDecoder().decode(plaintext));
};
