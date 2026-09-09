const net = require('net');

const normalizeIp = (value) => {
    let ip = String(value || '').trim();
    if (!ip) return 'unknown';

    // Handle IPv4 values accidentally passed with a port.
    if (net.isIP(ip) === 0 && /^\d{1,3}(?:\.\d{1,3}){3}:\d+$/.test(ip)) {
        ip = ip.slice(0, ip.lastIndexOf(':'));
    }

    // Normalize IPv4-mapped IPv6 addresses returned by Node's socket layer.
    if (ip.startsWith('::ffff:')) ip = ip.slice(7);
    if (ip === '::1') return '127.0.0.1';

    return net.isIP(ip) ? ip : 'unknown';
};

const getClientIp = (req) => {
    // Express resolves req.ip using the configured trust-proxy policy.
    // Do not manually trust x-forwarded-for here; that would allow spoofing.
    return normalizeIp(req?.ip || req?.socket?.remoteAddress);
};

module.exports = { normalizeIp, getClientIp };
