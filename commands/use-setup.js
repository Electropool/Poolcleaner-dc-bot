const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const db = require('../database/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('use-setup')
        .setDescription('Apply a specific setup to the server')
        .addStringOption(option =>
            option.setName('setup')
                .setDescription('Select the setup to use')
                .setRequired(true)
                .addChoices(
                    { name: 'Setup 1', value: 'setup1' },
                    { name: 'Setup 2', value: 'setup2' },
                    { name: 'Setup 3', value: 'setup3' }
                ))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        const setupKey = interaction.options.getString('setup');
        const guildId = interaction.guildId;

        try {
            const setup = await db.get('SELECT id FROM setups WHERE guild_id = ? AND setup_key = ?', [guildId, setupKey]);

            if (!setup) {
                return interaction.reply({ content: `❌ **${setupKey}** has not been configured yet. Use \`/setup-auto-clear\` first.`, ephemeral: true });
            }

            await db.run('UPDATE setups SET enabled = 1 WHERE guild_id = ? AND setup_key = ?', [guildId, setupKey]);

            const embed = new EmbedBuilder()
                .setColor('#2ecc71')
                .setTitle('🚀 Setup Applied')
                .setDescription(`**${setupKey.toUpperCase()}** is now active and running.`);

            await interaction.reply({ embeds: [embed], ephemeral: true });
            console.log(`[INFO] Setup ${setupKey} applied for guild ${guildId}`);
        } catch (error) {
            console.error('Use-setup error:', error);
            await interaction.reply({ content: '❌ Failed to apply setup.', ephemeral: true });
        }
    },
};
