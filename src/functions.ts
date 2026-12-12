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
 */
export const missingInfoMessage = (user: any): BaseMessageOptions => {
    const content = [
        `${user} we'll need some information before we can help you. Skip anything you've already answered.`,
        `Your problem might already be covered in the [Troubleshooting guide](<${troubleshootingUrl}>).`,
        "",
        "1. Which FGA version are you using, and is it from the Play Store or GitHub? (The version is at the top of the app's starting screen)",
        "2. What's your device model or emulator version?",
        "3. What's your Android version?",
        "4. Are you using Shizuku?",
        "5. What were you using FGA for (Battle, Lottery, Gift Box, ...), what did you expect to happen, and what did FGA do instead?",
        "6. Did you change any Fine-Tune settings? (Similarity, wait times, ...) If yes, what did you change?",
        "7. For Battle problems, open the battle config, tap the menu in the top right, choose **Export** and attach the `.fga` file.",
        "8. If the problem happens in FGO, record a video as described below.",
        "### Recording on Android 12 or below",
        "Go to **More Options → Advanced** and enable **Debug mode** and **Record Screen**.",
        "### Recording on Android 13 or above",
        "Either:",
        `- Run FGA with Shizuku ([video guide](<${shizukuVideoUrl}>)), then go to **More Options → Advanced** and enable **Debug mode** and **Record Screen**.`,
        `- Run FGA on an [emulator](<${emulatorUrl}>) and record it with your PC's screen recorder.`,
        "### Sharing the recording",
        "FGA's recorder saves a `record-YYYY-MM-DD-HH-mm-ss.mp4` file in your FGA folder after you've pressed the Stop button. You probably have to upload the video to YouTube or streamable.com to share it here.",
        "### Can't record?",
        "Then at least post screenshots of the problematic areas."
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
