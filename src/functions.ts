import chalk from "chalk"
import delay from "delay"
import { ActionRowBuilder, BaseMessageOptions, ButtonBuilder, ButtonStyle, GuildMember, PermissionFlagsBits, PermissionResolvable, TextChannel } from "discord.js"

type colorType = "text" | "variable" | "error"

const themeColors = {
    text: "#ff8e4d",
    variable: "#ff624d",
    error: "#f5426c"
}

export const getThemeColor = (color: colorType) => Number(`0x${themeColors[color].substring(1)}`)

export const color = (color: colorType, message: any) => {
    return chalk.hex(themeColors[color])(message)
}

export const checkPermissions = (member: GuildMember, permissions: Array<PermissionResolvable>) => {
    let neededPermissions: PermissionResolvable[] = []
    permissions.forEach(permission => {
        if (!member.permissions.has(permission)) neededPermissions.push(permission)
    })
    if (neededPermissions.length === 0) return null
    return neededPermissions.map(p => {
        if (typeof p === "string") return p.split(/(?=[A-Z])/).join(" ")
        else return Object.keys(PermissionFlagsBits).find(k => Object(PermissionFlagsBits)[k] === p)?.split(/(?=[A-Z])/).join(" ")
    })
}

export const sendTimedMessage = (message: string, channel: TextChannel, duration: number) => {
    channel.send(message)
        .then(async m => {
            await delay(duration)
                .then(() => channel.messages.fetch(m))
                .then(messageToDelete => messageToDelete.delete())
        })
    return
}

const troubleshootingUrl = "https://github.com/Fate-Grand-Automata/FGA/wiki/Troubleshooting"
const shizukuVideoUrl = "https://youtu.be/X3xHAr5Lg8Y"
const emulatorUrl = "https://github.com/Fate-Grand-Automata/FGA/wiki/Running-on-Emulators"

/**
 * Builds the message asking a user for the details needed to investigate their problem.
 * Links are wrapped in `<>` so that Discord doesn't add a preview for each of them.
 * Discord rejects messages longer than 2000 characters, including the mention.
 */
export const missingInfoMessage = (user: any): BaseMessageOptions => {
    const content = [
        `${user} we'll need some information before we can help you. Skip anything you've already answered.`,
        `Your problem might already be covered in the [Troubleshooting guide](<${troubleshootingUrl}>).`,
        "",
        "1. Which FGA version are you using, and did you install it from the Play Store or GitHub? (The version is at the top of FGA's start screen)",
        "2. What's your device model or emulator version?",
        "3. What's your Android version?",
        "4. What were you using FGA for (Battle, Lottery, Gift Box, ...), what did you expect to happen, and what did FGA do instead?",
        "5. Did you change any Fine-Tune settings? (Similarity, wait times, ...) If yes, what did you change?",
        "6. For Battle problems, open the battle config, tap the menu in the top right, choose **Export** and attach the `.fga` file.",
        "7. If FGA does something wrong while playing FGO, record a video of it happening as described below.",
        "### Recording on Android 12 or below",
        "Go to **More Options → Advanced**, enable **Debug mode** and **Record Screen**, then start FGA and let it run until the problem happens.",
        "### Recording on Android 13 or above",
        "Either:",
        `- **Phone only:** set up Shizuku with the [video guide](<${shizukuVideoUrl}>), then go to **More Options → Advanced**, enable **Debug mode** and **Record Screen**, start FGA and let it run until the problem happens.`,
        `- **With a PC:** run FGA on an [emulator](<${emulatorUrl}>) and record it with the emulator's built-in recorder, or with a screen recorder on your PC if it has none.`,
        "### Sharing the recording",
        "After you press Stop, FGA saves a `record-YYYY-MM-DD-HH-mm-ss.mp4` file in the folder shown in **More Options → Storage → Folder**.",
        "Upload the video here. If it's too big, upload it to [YouTube](<https://youtube.com>) or [Streamable](<https://streamable.com>) and post the link.",
        "### Can't record?",
        "Post screenshots of where FGA gets stuck or does something wrong."
    ].join("\n")

    const links = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder().setStyle(ButtonStyle.Link).setLabel("Troubleshooting guide").setURL(troubleshootingUrl),
        new ButtonBuilder().setStyle(ButtonStyle.Link).setLabel("Shizuku video").setURL(shizukuVideoUrl),
        new ButtonBuilder().setStyle(ButtonStyle.Link).setLabel("Emulator guide").setURL(emulatorUrl)
    )

    return {
        content,
        components: [links]
    }
}
