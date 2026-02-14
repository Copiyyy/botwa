
const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion } = require("@whiskeysockets/baileys")
const pino = require("pino")
const qrcode = require("qrcode-terminal")
const config = require("./config")

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState("session")
    const { version } = await fetchLatestBaileysVersion()

    const sock = makeWASocket({
        logger: pino({ level: "silent" }),
        auth: state,
        version
    })

    sock.ev.on("creds.update", saveCreds)

    sock.ev.on("connection.update", ({ qr, connection }) => {
        if (qr) qrcode.generate(qr, { small: true })
        if (connection === "open") console.log("Bot Connected ✅")
    })

    sock.ev.on("messages.upsert", async ({ messages }) => {
        const msg = messages[0]
        if (!msg.message) return

        const from = msg.key.remoteJid
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text
        if (!text) return

        if (!text.startsWith(config.prefix)) return

        const args = text.slice(config.prefix.length).trim().split(/ +/)
        const command = args.shift().toLowerCase()

        if (command === "menu") {
            let menu = `
╭──「 ${config.botName} 」
│
│ .menu
│ .ping
│
╰────────────`
            sock.sendMessage(from, { text: menu })
        }

        if (command === "ping") {
            sock.sendMessage(from, { text: "Pong 🏓 Bot aktif!" })
        }
    })
}

startBot()
