import {
    ActionRowBuilder,
    BaseMessageOptions,
    ButtonBuilder,
    ButtonInteraction,
    ButtonStyle,
    FileUploadBuilder,
    InteractionUpdateOptions,
    LabelBuilder,
    MessageFlags,
    ModalBuilder,
    ModalSubmitInteraction,
    TextInputBuilder,
    TextInputStyle,
    User
} from "discord.js"

const troubleshootingUrl = "https://github.com/Fate-Grand-Automata/FGA/wiki/Troubleshooting"
const shizukuVideoUrl = "https://youtu.be/X3xHAr5Lg8Y"
const emulatorUrl = "https://github.com/Fate-Grand-Automata/FGA/wiki/Running-on-Emulators"

const buttonIds = {
    openForm: "bug-report:open-form",
    recordingHelp: "bug-report:recording-help",
    recordingOldAndroid: "bug-report:recording-old-android",
    recordingNewAndroid: "bug-report:recording-new-android",
    recordingEmulator: "bug-report:recording-emulator"
}

const formId = "bug-report:form"

const fieldIds = {
    version: "version",
    device: "device",
    problem: "problem",
    fineTune: "fine-tune",
    battleConfig: "battle-config"
}

/*
 * The summary posted after the form is submitted must stay under Discord's 2000-character limit,
 * so the field limits plus the summary's own text have to add up to less than that.
 */
const maxLengths = {
    version: 50,
    device: 100,
    problem: 1000,
    fineTune: 300
}

const recordingHelpButton = () => new ButtonBuilder()
    .setCustomId(buttonIds.recordingHelp)
    .setStyle(ButtonStyle.Secondary)
    .setLabel("How do I record a video?")

/**
 * Builds the message asking a user to fill in the bug report form.
 * Links are wrapped in `<>` so that Discord doesn't add a preview for each of them.
 */
export const missingInfoMessage = (user: User | string): BaseMessageOptions => {
    const content = [
        `${user} to help you, we need some details about your problem. It only takes a minute.`,
        "1. Press **Fill in bug report** and answer the questions.",
        "2. If FGA does something wrong while playing FGO, press **How do I record a video?** and post a video of it happening.",
        "",
        `Your problem might already be covered in the [Troubleshooting guide](<${troubleshootingUrl}>).`
    ].join("\n")

    const buttons = new ActionRowBuilder<ButtonBuilder>().addComponents(
        new ButtonBuilder().setCustomId(buttonIds.openForm).setStyle(ButtonStyle.Primary).setLabel("Fill in bug report"),
        recordingHelpButton(),
        new ButtonBuilder().setStyle(ButtonStyle.Link).setLabel("Troubleshooting guide").setURL(troubleshootingUrl)
    )

    return {
        content,
        components: [buttons]
    }
}

const bugReportForm = () => new ModalBuilder()
    .setCustomId(formId)
    .setTitle("Bug report")
    .addLabelComponents(
        new LabelBuilder()
            .setLabel("FGA version and where you installed it from")
            .setDescription("The version is at the top of FGA's start screen.")
            .setTextInputComponent(new TextInputBuilder()
                .setCustomId(fieldIds.version)
                .setStyle(TextInputStyle.Short)
                .setPlaceholder("e.g. 3092 from the Play Store or GitHub")
                .setMaxLength(maxLengths.version)),
        new LabelBuilder()
            .setLabel("Device or emulator, and Android version")
            .setDescription("Your phone shows its Android version in Settings → About phone.")
            .setTextInputComponent(new TextInputBuilder()
                .setCustomId(fieldIds.device)
                .setStyle(TextInputStyle.Short)
                .setPlaceholder("e.g. Samsung Galaxy S23, Android 14")
                .setMaxLength(maxLengths.device)),
        new LabelBuilder()
            .setLabel("What went wrong?")
            .setDescription("What were you using FGA for (Battle, Lottery, ...), what did you expect and what happened instead?")
            .setTextInputComponent(new TextInputBuilder()
                .setCustomId(fieldIds.problem)
                .setStyle(TextInputStyle.Paragraph)
                .setMaxLength(maxLengths.problem)),
        new LabelBuilder()
            .setLabel("Fine-Tune settings you changed")
            .setDescription("Similarity, wait times, ... Leave empty if you didn't change any.")
            .setTextInputComponent(new TextInputBuilder()
                .setCustomId(fieldIds.fineTune)
                .setStyle(TextInputStyle.Short)
                .setRequired(false)
                .setMaxLength(maxLengths.fineTune)),
        new LabelBuilder()
            .setLabel("Battle config (for Battle problems)")
            .setDescription("In the battle config, tap the menu in the top right and choose Export.")
            .setFileUploadComponent(new FileUploadBuilder()
                .setCustomId(fieldIds.battleConfig)
                .setRequired(false)
                .setMaxValues(1))
    )

const recordingChoices = (selectedId?: string) => {
    const choice = (id: string, label: string) => new ButtonBuilder()
        .setCustomId(id)
        .setStyle(id == selectedId ? ButtonStyle.Primary : ButtonStyle.Secondary)
        .setLabel(label)

    return new ActionRowBuilder<ButtonBuilder>().addComponents(
        choice(buttonIds.recordingOldAndroid, "Phone with Android 12 or below"),
        choice(buttonIds.recordingNewAndroid, "Phone with Android 13 or above"),
        choice(buttonIds.recordingEmulator, "Emulator on a PC")
    )
}

const fgaRecorderSteps = [
    "Go to **More Options → Advanced** and enable **Debug mode** and **Record Screen**.",
    "Start FGA and let it run until the problem happens, then press Stop.",
    "FGA saves a `record-YYYY-MM-DD-HH-mm-ss.mp4` file in the folder shown in **More Options → Storage → Folder**."
]

const sharingInstructions = [
    "### Sharing the recording",
    "Upload the video here. If it's too big, upload it to [YouTube](<https://youtube.com>) or [Streamable](<https://streamable.com>) and post the link.",
    "### Can't record?",
    "Post screenshots of where FGA gets stuck or does something wrong."
]

const numbered = (steps: string[]) => steps.map((step, index) => `${index + 1}. ${step}`)

const recordingInstructions: Record<string, string[]> = {
    [buttonIds.recordingOldAndroid]: [
        "### Recording on Android 12 or below",
        ...numbered(fgaRecorderSteps)
    ],
    [buttonIds.recordingNewAndroid]: [
        "### Recording on Android 13 or above",
        ...numbered([`Set up Shizuku with the [video guide](<${shizukuVideoUrl}>).`, ...fgaRecorderSteps])
    ],
    [buttonIds.recordingEmulator]: [
        "### Recording on an emulator",
        `Run FGA on an [emulator](<${emulatorUrl}>) and record it with the emulator's built-in recorder, or with a screen recorder on your PC if it has none.`
    ]
}

const recordingHelp = (selectedId: string): InteractionUpdateOptions => ({
    content: [...recordingInstructions[selectedId], ...sharingInstructions].join("\n"),
    components: [recordingChoices(selectedId)]
})

/**
 * Handles the buttons of the missing-info message and the recording help.
 * Buttons that don't belong to the bug report are ignored.
 */
export const handleBugReportButton = async (interaction: ButtonInteraction): Promise<void> => {
    const id = interaction.customId
    if (id == buttonIds.openForm) {
        await interaction.showModal(bugReportForm())
    } else if (id == buttonIds.recordingHelp) {
        // Only the person who pressed the button sees the help, so the thread stays readable.
        await interaction.reply({
            content: "Where do you run FGA?\nYou can find your phone's Android version in Settings → About phone.",
            components: [recordingChoices()],
            flags: MessageFlags.Ephemeral
        })
    } else if (id in recordingInstructions) {
        await interaction.update(recordingHelp(id))
    }
}

/**
 * Posts the answers of a submitted bug report form in the channel the form was opened from.
 * Submissions of other forms are ignored.
 */
export const handleBugReportForm = async (interaction: ModalSubmitInteraction): Promise<void> => {
    if (interaction.customId != formId) return

    // Re-uploading the battle config can take longer than the 3 seconds Discord waits for a reply.
    await interaction.deferReply()

    const fields = interaction.fields
    const fineTune = fields.getTextInputValue(fieldIds.fineTune).trim() || "None"
    const battleConfigs = fields.getUploadedFiles(fieldIds.battleConfig)

    const summaryContent = (note?: string) => [
        `### Bug report from ${interaction.user}`,
        ...(note ? [`-# ${note}`] : []),
        `**FGA version:** ${fields.getTextInputValue(fieldIds.version)}`,
        `**Device and Android version:** ${fields.getTextInputValue(fieldIds.device)}`,
        `**Changed Fine-Tune settings:** ${fineTune}`,
        "**What went wrong:**",
        // `>>>` quotes everything after it, including line breaks in the answer, so it must come last.
        `>>> ${fields.getTextInputValue(fieldIds.problem)}`
    ].join("\n")

    const summary = {
        components: [new ActionRowBuilder<ButtonBuilder>().addComponents(recordingHelpButton())],
        // The answers are user input, so they must not be able to ping @everyone or roles.
        allowedMentions: { parse: [] }
    }

    try {
        await interaction.editReply({
            ...summary,
            content: summaryContent(),
            files: battleConfigs ? [...battleConfigs.values()] : []
        })
        return
    } catch (error) {
        // The upload field accepts any file, which may be too big for the bot to upload again.
        console.error(error)
    }

    try {
        await interaction.editReply({
            ...summary,
            content: summaryContent("The attached file couldn't be posted. Please attach it in this thread yourself.")
        })
        return
    } catch (error) {
        console.error(error)
    }

    await interaction.editReply({
        content: "Sorry, your bug report couldn't be posted. Please try again or write your answers in this thread."
    })
}
