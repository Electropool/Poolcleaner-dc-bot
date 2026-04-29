const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ChannelSelectMenuBuilder, RoleSelectMenuBuilder, StringSelectMenuBuilder, ChannelType, ComponentType } = require('discord.js');
const db = require('../database/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup-auto-clear')
        .setDescription('Configure auto-clear settings')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        let setupData = {
            channels: [],
            mode: 'blacklist',
            roles: [],
            delay: 0,
            types: [],
            key: 'setup1'
        };

        const embed = new EmbedBuilder()
            .setColor('#3498db')
            .setTitle('🛠️ Auto-Clear Setup')
            .setDescription('Step 1: Select the channels to monitor.');

        const channelRow = new ActionRowBuilder().addComponents(
            new ChannelSelectMenuBuilder()
                .setCustomId('select_channels')
                .setPlaceholder('Select channels...')
                .setMinValues(1)
                .setMaxValues(10)
                .addChannelTypes(ChannelType.GuildText)
        );

        const response = await interaction.editReply({
            embeds: [embed],
            components: [channelRow]
        });

        console.log(`[INFO] Started auto-clear setup for guild ${interaction.guildId}`);

        const collector = response.createMessageComponentCollector({
            time: 300000 
        });

        collector.on('collect', async i => {
            if (i.customId === 'select_channels') {
                setupData.channels = i.values;
                
                embed.setDescription('Step 2: Choose Mode (Whitelist/Blacklist)\n\n**Whitelist**: Keep messages from selected roles.\n**Blacklist**: Delete messages from selected roles.');
                const modeRow = new ActionRowBuilder().addComponents(
                    new StringSelectMenuBuilder()
                        .setCustomId('select_mode')
                        .setPlaceholder('Select mode...')
                        .addOptions([
                            { label: 'Whitelist', value: 'whitelist' },
                            { label: 'Blacklist', value: 'blacklist' }
                        ])
                );
                await i.update({ embeds: [embed], components: [modeRow] });
            } 
            else if (i.customId === 'select_mode') {
                setupData.mode = i.values[0];
                
                embed.setDescription(`Step 3: Select Roles for **${setupData.mode}** mode.`);
                const roleRow = new ActionRowBuilder().addComponents(
                    new RoleSelectMenuBuilder()
                        .setCustomId('select_roles')
                        .setPlaceholder('Select roles...')
                        .setMinValues(1)
                        .setMaxValues(10)
                );
                await i.update({ embeds: [embed], components: [roleRow] });
            }
            else if (i.customId === 'select_roles') {
                setupData.roles = i.values;
                
                embed.setDescription('Step 4: Set Delay (seconds) before message deletion.');
                const delayRow = new ActionRowBuilder().addComponents(
                    new StringSelectMenuBuilder()
                        .setCustomId('select_delay')
                        .setPlaceholder('Select delay...')
                        .addOptions([
                            { label: 'Immediate (0s)', value: '0' },
                            { label: '5 Seconds', value: '5' },
                            { label: '10 Seconds', value: '10' },
                            { label: '30 Seconds', value: '30' },
                            { label: '1 Minute', value: '60' },
                            { label: '5 Minutes', value: '300' }
                        ])
                );
                await i.update({ embeds: [embed], components: [delayRow] });
            }
            else if (i.customId === 'select_delay') {
                setupData.delay = parseInt(i.values[0]);
                
                embed.setDescription('Step 5: Select message types to target.');
                const typeRow = new ActionRowBuilder().addComponents(
                    new StringSelectMenuBuilder()
                        .setCustomId('select_types')
                        .setPlaceholder('Select types...')
                        .setMinValues(1)
                        .setMaxValues(4)
                        .addOptions([
                            { label: 'Text Messages', value: 'text' },
                            { label: 'Images/Media', value: 'media' },
                            { label: 'Embeds', value: 'embed' },
                            { label: 'Stickers', value: 'sticker' }
                        ])
                );
                await i.update({ embeds: [embed], components: [typeRow] });
            }
            else if (i.customId === 'select_types') {
                setupData.types = i.values;
                
                embed.setDescription('Step 6: Save this configuration as:');
                const saveRow = new ActionRowBuilder().addComponents(
                    new StringSelectMenuBuilder()
                        .setCustomId('select_key')
                        .setPlaceholder('Select slot...')
                        .addOptions([
                            { label: 'Setup 1', value: 'setup1' },
                            { label: 'Setup 2', value: 'setup2' },
                            { label: 'Setup 3', value: 'setup3' }
                        ])
                );
                await i.update({ embeds: [embed], components: [saveRow] });
            }
            else if (i.customId === 'select_key') {
                setupData.key = i.values[0];
                
                try {
                    const existing = await db.get('SELECT id FROM setups WHERE guild_id = ? AND setup_key = ?', [i.guildId, setupData.key]);
                    
                    if (existing) {
                        await db.run('DELETE FROM setup_channels WHERE setup_id = ?', [existing.id]);
                        await db.run('DELETE FROM setup_roles WHERE setup_id = ?', [existing.id]);
                        await db.run('DELETE FROM setup_types WHERE setup_id = ?', [existing.id]);
                        await db.run('DELETE FROM setups WHERE id = ?', [existing.id]);
                    }

                    const result = await db.run('INSERT INTO setups (guild_id, setup_key, mode, delay, enabled) VALUES (?, ?, ?, ?, ?)', [i.guildId, setupData.key, setupData.mode, setupData.delay, 1]);
                    const setupId = result.id;

                    for (const channelId of setupData.channels) await db.run('INSERT INTO setup_channels (setup_id, channel_id) VALUES (?, ?)', [setupId, channelId]);
                    for (const roleId of setupData.roles) await db.run('INSERT INTO setup_roles (setup_id, role_id) VALUES (?, ?)', [setupId, roleId]);
                    for (const type of setupData.types) await db.run('INSERT INTO setup_types (setup_id, type) VALUES (?, ?)', [setupId, type]);

                    embed.setTitle('✅ Setup Saved')
                        .setColor('#2ecc71')
                        .setDescription(`**${setupData.key.toUpperCase()}** has been configured and enabled.\n\n**Settings:**\n- Channels: ${setupData.channels.map(c => `<#${c}>`).join(', ')}\n- Mode: ${setupData.mode}\n- Delay: ${setupData.delay}s\n- Types: ${setupData.types.join(', ')}`);
                    
                    await i.update({ embeds: [embed], components: [] });
                    collector.stop();
                    console.log(`[INFO] Setup ${setupData.key} saved for guild ${i.guildId}`);
                } catch (error) {
                    console.error('Setup save error:', error);
                    await i.reply({ content: 'Failed to save setup. Check console.', ephemeral: true });
                }
            }
        });
    },
};
