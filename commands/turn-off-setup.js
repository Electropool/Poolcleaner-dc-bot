const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../database/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('turn-off-setup')
        .setDescription('Disable a specific auto-clear setup')
        .addStringOption(option =>
            option.setName('setup')
                .setDescription('Select setup')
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
            const setup = await db.get('SELECT enabled FROM setups WHERE guild_id = ? AND setup_key = ?', [guildId, setupKey]);

            if (!setup) {
                return interaction.reply({ content: `❌ **${setupKey}** is not configured.`, ephemeral: true });
            }

            if (!setup.enabled) {
                return interaction.reply({ content: `ℹ️ **${setupKey}** is already disabled.`, ephemeral: true });
            }

            await db.run('UPDATE setups SET enabled = 0 WHERE guild_id = ? AND setup_key = ?', [guildId, setupKey]);
            await interaction.reply({ content: `🛑 **${setupKey}** has been turned OFF.`, ephemeral: true });
            console.log(`[INFO] Setup ${setupKey} turned OFF for guild ${guildId}`);
        } catch (error) {
            console.error('Turn-off error:', error);
            await interaction.reply({ content: '❌ Failed to disable setup.', ephemeral: true });
        }
    },
};
