require("dotenv").config();

const normalizePhoneNumber = (phoneNumber) => {
    let value = String(phoneNumber || "").trim().replace(/[\s()+-]/g, "");
    if (value.startsWith("0")) value = `855${value.slice(1)}`;
    if (!value.startsWith("855")) value = value.replace(/^\+/, "");

    if (!/^855[1-9]\d{7,8}$/.test(value)) {
        throw new Error("Phone number must be a valid Cambodia number");
    }
    return value;
};

const sendPlasgateSms = async (phoneNumber, content) => {
    const privateKey = process.env.PLASGATE_API_KEY;
    const secret = process.env.PLASGATE_SECRET || process.env.PLASGATE_SECRET_KEY;
    const sender = process.env.PLASGATE_SENDER;

    if (!privateKey) throw new Error("PLASGATE_API_KEY is not configured");
    if (!secret) throw new Error("PLASGATE_SECRET is not configured");
    if (!sender) throw new Error("PLASGATE_SENDER is not configured");

    const url = new URL("https://cloudapi.plasgate.com/rest/send");
    url.searchParams.set("private_key", privateKey);

    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-Secret": secret,
        },
        body: JSON.stringify({
            sender,
            to: normalizePhoneNumber(phoneNumber),
            content: String(content || "").trim(),
        }),
    });

    const raw = await response.text();
    let result;
    try {
        result = JSON.parse(raw);
    } catch {
        result = { raw };
    }

    if (!response.ok) {
        throw new Error(`PlasGate SMS failed (${response.status}): ${result.message || result.raw || "Unknown error"}`);
    }

    return result;
};

module.exports = { normalizePhoneNumber, sendPlasgateSms };
