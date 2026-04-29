const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../database/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('reset-setup')
        .setDescription('Remove all setups and reset the database for this server')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        const guildId = interaction.guildId;

        try {
            const setups = await db.query('SELECT id FROM setups WHERE guild_id = ?', [guildId]);
            
            for (const setup of setups) {
                await db.run('DELETE FROM setup_channels WHERE setup_id = ?', [setup.id]);
                await db.run('DELETE FROM setup_roles WHERE setup_id = ?', [setup.id]);
                await db.run('DELETE FROM setup_types WHERE setup_id = ?', [setup.id]);
            }
            
            await db.run('DELETE FROM setups WHERE guild_id = ?', [guildId]);

            await interaction.reply({ content: '♻️ All auto-clear setups for this server have been reset.', ephemeral: true });
            console.log(`[INFO] All setups reset for guild ${guildId}`);
        } catch (error) {
            console.error('Reset error:', error);
            await interaction.reply({ content: '❌ Failed to reset setups.', ephemeral: true });
        }
    },
};
