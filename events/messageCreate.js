const { Events } = require('discord.js');
const db = require('../database/db');

module.exports = {
    name: Events.MessageCreate,
    async execute(message) {
        if (message.author.bot || !message.guild) return;

        try {
            const setups = await db.query(`
                SELECT s.* 
                FROM setups s
                JOIN setup_channels sc ON s.id = sc.setup_id
                WHERE s.guild_id = ? AND sc.channel_id = ? AND s.enabled = 1
            `, [message.guildId, message.channelId]);

            if (setups.length === 0) return;

            for (const setup of setups) {
                console.log(`[INFO] Evaluating message ${message.id} in ${message.channelId} for setup ${setup.setup_key} (Delay: ${setup.delay}s)`);
                
                const roles = (await db.query('SELECT role_id FROM setup_roles WHERE setup_id = ?', [setup.id])).map(r => r.role_id);
                const types = (await db.query('SELECT type FROM setup_types WHERE setup_id = ?', [setup.id])).map(t => t.type);

                setTimeout(async () => {
                    try {
                        const fetchedMsg = await message.channel.messages.fetch(message.id).catch(() => null);
                        if (!fetchedMsg) return;

                        let shouldDelete = false;

                        // Role Logic
                        const memberRoles = message.member ? Array.from(message.member.roles.cache.keys()) : [];
                        let roleMatch = false;
                        for (const rId of memberRoles) {
                            if (roles.includes(rId)) {
                                roleMatch = true;
                                break;
                            }
                        }

                        if (setup.mode === 'whitelist') {
                            if (!roleMatch) shouldDelete = true;
                        } else {
                            if (roleMatch) shouldDelete = true;
                        }

                        if (shouldDelete) {
                            let typeMatch = false;
                            if (types.includes('text') && fetchedMsg.content.length > 0) typeMatch = true;
                            if (types.includes('media') && (fetchedMsg.attachments.size > 0 || fetchedMsg.content.includes('http'))) typeMatch = true;
                            if (types.includes('embed') && fetchedMsg.embeds.length > 0) typeMatch = true;
                            if (types.includes('sticker') && fetchedMsg.stickers.size > 0) typeMatch = true;

                            if (typeMatch) {
                                await fetchedMsg.delete().catch(() => null);
                                console.log(`[CLEANUP] Deleted message ${message.id} in ${message.channelId} matching ${setup.setup_key} rules.`);
                            }
                        }
                    } catch (error) {
                        console.error('Auto-clean timeout error:', error);
                    }
                }, setup.delay * 1000);
            }
        } catch (error) {
            console.error('Message evaluation error:', error);
        }
    },
};
