import { createCipheriv, createDecipheriv, randomBytes, randomUUID, } from "node:crypto";
const prefix = "cgpc-parts-v1:";
const size = 1000, limit = 64;
// Orphaned fragments from interrupted writes are unusable without the primary key.
function seal(value) {
    const secret = randomBytes(32), iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", secret, iv);
    const data = Buffer.concat([
        iv,
        cipher.update(value, "utf8"),
        cipher.final(),
        cipher.getAuthTag(),
    ]).toString("base64");
    return { secret: secret.toString("hex"), data };
}
function unseal(data, secret) {
    try {
        const bytes = Buffer.from(data, "base64");
        if (bytes.toString("base64") !== data)
            throw Error();
        const cipher = createDecipheriv("aes-256-gcm", Buffer.from(secret, "hex"), bytes.subarray(0, 12));
        cipher.setAuthTag(bytes.subarray(-16));
        return Buffer.concat([
            cipher.update(bytes.subarray(12, -16)),
            cipher.final(),
        ]).toString("utf8");
    }
    catch {
        throw Error("VAULT_INVALID");
    }
}
function parse(value) {
    if (!value?.startsWith(prefix))
        return;
    const [key, count, secret, ...extra] = value.slice(prefix.length).split(":");
    if (extra.length ||
        !/^[a-f0-9-]{36}$/.test(key) ||
        !/^\d+$/.test(count) ||
        Number(count) < 1 ||
        Number(count) > limit ||
        !/^[a-f0-9]{64}$/.test(secret))
        throw Error("VAULT_INVALID");
    return { key, count: Number(count), secret };
}
// Called under the same cross-process registration lock as token rotation.
// A single entry remains readable by old versions. Long records commit pointer last.
export function windowsEntry(primary, part) {
    async function remove(key, count) {
        for (let n = 0; n < count; n++)
            await part(key + "-" + n)
                .deletePassword()
                .catch(() => { });
    }
    async function write(value) {
        const old = parse(await primary.getPassword());
        if (value === null)
            await primary.deletePassword();
        else if (Buffer.byteLength(value) <= size && value.length <= size)
            await primary.setPassword(value);
        else {
            const { data, secret } = seal(value);
            const count = Math.ceil(data.length / size);
            if (count > limit)
                throw Error("KEYRING_SIZE");
            const key = randomUUID();
            let written = 0;
            try {
                for (; written < count; written++)
                    await part(key + "-" + written).setPassword(data.slice(written * size, (written + 1) * size));
                await primary.setPassword(prefix + key + ":" + count + ":" + secret);
            }
            catch (e) {
                await remove(key, written);
                throw e;
            }
        }
        if (old)
            await remove(old.key, old.count);
    }
    return {
        async getPassword() {
            const raw = await primary.getPassword(), ref = parse(raw);
            if (!ref)
                return raw;
            let data = "";
            for (let i = 0; i < ref.count; i++) {
                const text = await part(ref.key + "-" + i).getPassword();
                if (!text || text.length > size)
                    throw Error("VAULT_INVALID");
                data += text;
            }
            return unseal(data, ref.secret);
        },
        setPassword: (value) => write(value),
        deletePassword: () => write(null),
    };
}
