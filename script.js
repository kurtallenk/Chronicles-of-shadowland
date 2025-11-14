    // Global Character Definitions
    let player = {};
    let enemy = {};
    const MISS_CHANCE = 0.2; // 20% chance to miss an attack
    let boss1Kills = 0;
    let boss2Kills = 0;
    let boss3Kills = 0;
    let dragonBossKill = 0;
    let mobsKills = 0;
    
    // Global State Tracking (NEW)
    let currentLocationEnemyType = null;


    // --- CHARACTER STATS (UPDATED: Added Level/XP) ---
    const KNIGHT_STATS = {
        class: 'Knight',
        emoji: '🤺',
        imgURL: 'rpg_icons/Knight1.png',
        name: 'Sir Kael',
        // Leveling
        level: 1,
        xp: 0,
        xpToNextLevel: 100,
        // Base Stats
        maxHealth: 120, health: 120,
        maxMana: 20, mana: 20,     // Low Mana
        maxStamina: 80, stamina: 80, // High Stamina
        attack: 20, // default 20
        magicAttack: 10, 
        defense: 7,
        isDefending: false,
        healCD: 0, magicCD: 0, chargeCD: 0, defendCD: 0
    };

    const MAGE_STATS = {
        class: 'Mage',
        emoji: '🧙‍♂️',
        imgURL: 'rpg_icons/Wizard1.png',
        name: 'Aeris',
        // Leveling
        level: 1,
        xp: 0,
        xpToNextLevel: 100,
        // Base Stats
        maxHealth: 80, health: 80,
        maxMana: 80, mana: 80,     // High Mana
        maxStamina: 30, stamina: 30, // Low Stamina
        attack: 10, // Low physical attack
        magicAttack: 30, // High magic attack
        defense: 3,
        isDefending: false,
        healCD: 0, magicCD: 0, chargeMagicCD: 0 //
    };
    
    // --- ENEMY TEMPLATES ---
    const ENEMY_TEMPLATES = {
        'goblin': {
            name: 'Grave Goblin',
            emoji: '👹',
            imgURL: 'rpg_icons/Goblin1.png',
            level: 3, // Enemy Level
            xpValue: 75, // XP reward for winning
            maxHealth: 80, health: 80,
            maxMana: 30, mana: 30,
            attack: 12,
            defense: 2,
            threat: 'Medium'
        },
        'bat': {
            name: 'Giant Bat',
            emoji: '🦇',
            imgURL: 'rpg_icons/Bat1.png',
            level: 1, // Enemy Level
            xpValue: 40, // XP reward for winning
            maxHealth: 50, health: 50,
            maxMana: 10, mana: 10,
            attack: 8,
            defense: 0,
            threat: 'Low'
        },
        'ogre': {
            name: 'Mountain Ogre',
            emoji: '🦍', 
            imgURL: 'rpg_icons/Ogre1.png',
            level: 5, // Enemy Level
            xpValue: 150, // XP reward for winning
            maxHealth: 150, health: 150,
            maxMana: 10, mana: 10,
            attack: 25,
            defense: 5,
            threat: 'High'
        }
    };
    
    // --- ENEMY BOSS TEMPLATES (NEW) ---
    const ENEMY_BOSS_TEMPLATES = {
        'goblin': {
            name: 'Goblin Warlord',
            emoji: '🏆',
            imgURL: 'rpg_icons/GoblinWarlord1.png',
            level: 8, 
            xpValue: 300, 
            maxHealth: 220, health: 220,
            maxMana: 50, mana: 50,
            attack: 30,
            defense: 10,
            threat: 'BOSS'
        },
        'bat': {
            name: 'Vampire Lord',
            emoji: '🧛',
            imgURL: 'rpg_icons/Vampire1.png',
            level: 5, 
            xpValue: 180, 
            maxHealth: 120, health: 120,
            maxMana: 30, mana: 30,
            attack: 18,
            defense: 5,
            threat: 'BOSS'
        },
        'ogre': {
            name: 'Ogre King',
            emoji: '👑', 
            imgURL: 'rpg_icons/OgreKing1.png',
            level: 12, 
            xpValue: 500, 
            maxHealth: 350, health: 350,
            maxMana: 20, mana: 20,
            attack: 40,
            defense: 15,
            threat: 'BOSS'
        },

        'dragon': {
            name: 'Eldaur',
            emoji: '🐉', 
            imgURL: 'rpg_icons/Dragon1.png',
            level: 20, 
            xpValue: 500, 
            maxHealth: 850, health: 850,
            maxMana: 20, mana: 20,
            attack: 80,
            defense: 20,
            threat: 'FINAL BOSS'
        }
    };


    // --- LEVELING LOGIC CONSTANTS ---
    const LEVEL_SCALING = {
        hp: 30, // base increase in max HP
        resource: 10, // base increase in max Mana/Stamina
        attack: 5, // base increase in Attack/MagicAttack
        defense: 3, // base increase in Defense
        xp_multiplier: 1.5 // how fast XP required increases
    };

    // Resource and Cooldown Constants 
    const RESOURCE_COSTS = {
        // Shared
        attack: { resource: 'stamina', amount: 5, name: 'Attack' },
        // Knight Specific
        defend: { resource: null, amount: 5, cd: 2, name: 'Defend' },
        charge: { resource: 'stamina', amount: 30, damageMult: 1.8, cd: 4, name: 'Charge Attack' },
        // Mage Specific
        magic: { resource: 'mana', amount: 15, damageMult: 1.0, cd: 2, name: 'Magic Attack' }, // Regular Magic
        heal: { resource: 'mana', amount: 5, cd: 2, name: 'Spirit (Heal)' },
        magicExplode: { resource: 'mana', amount: 30, damageMult: 2.2, cd: 5, name: 'Magic Explode' }, // Mage's heavy attack
        // Placeholder
        pass: { resource: null, amount: 0, name: 'Wait' }
    };

    const COOLDOWN_MAPPING = {
        'knight': {
            charge: 'chargeCD',
            defend: 'defendCD'
        },
        'mage': {
            magic: 'magicCD',
            heal: 'healCD',
            magicExplode: 'chargeMagicCD' // Map Magic Explode to the chargeCD slot
        }
    }
    
    // Game State Management
    let gameState = {
        screen: 'menu', // 'menu', 'selection', 'map', 'rest', 'combat', 'result', 'shop'
        turn: 'player'
    };

    // --- SOUND SYNTHESIZERS (omitted for brevity, assume they are still here) ---
    const attackSynth = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.005, decay: 0.1, sustain: 0.01, release: 0.1 } }).toDestination();
    function playAttackSound() { if (Tone.context.state !== 'running') { Tone.start(); } attackSynth.triggerAttackRelease("8n"); }
    
    const healSynth = new Tone.MembraneSynth({ octaves: 5, pitchDecay: 0.05, envelope: { attack: 0.01, decay: 0.4, sustain: 0.1, release: 0.1 } }).toDestination();
    healSynth.volume.value = -10;
    function playHealSound() { if (Tone.context.state !== 'running') { Tone.start(); } healSynth.triggerAttackRelease("C5", "8n", Tone.now()); healSynth.triggerAttackRelease("E5", "8n", Tone.now() + 0.05); }
    const missSynth = new Tone.MembraneSynth({ pitchDecay: 0.008, octaves: 2, envelope: { attack: 0.001, decay: 0.05, sustain: 0, release: 0.1 } }).toDestination();
    missSynth.volume.value = -12;
    function playMissSound() { if (Tone.context.state !== 'running') { Tone.start(); } missSynth.triggerAttackRelease("D3", "32n"); }
    
    const magicSynth = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "sine" }, envelope: { attack: 0.01, decay: 0.2, sustain: 0.1, release: 0.5 } }).toDestination();
    const delay = new Tone.FeedbackDelay("8n", 0.5).toDestination();
    magicSynth.connect(delay);
    magicSynth.volume.value = -8;
    function playMagicSound() { if (Tone.context.state !== 'running') { Tone.start(); } const now = Tone.now(); magicSynth.triggerAttackRelease(["C4", "E4", "G4"], "4n", now); }

    const chargeMagicSynth = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "sine" }, envelope: { attack: 0.01, decay: 0.2, sustain: 0.1, release: 0.5 } }).toDestination();
    const delay2 = new Tone.FeedbackDelay("8n", 0.5).toDestination();
    chargeMagicSynth.connect(delay2);
    chargeMagicSynth.volume.value = -3;
    function playChargeMagicSound() { if (Tone.context.state !== 'running') { Tone.start(); } const now = Tone.now(); chargeMagicSynth.triggerAttackRelease(["G4", "D8", "A4"], "4n", now); }
    
    const chargeSynth = new Tone.MembraneSynth({ pitchDecay: 0.05, octaves: 0.5, envelope: { attack: 0.005, decay: 0.4, sustain: 0.01, release: 0.1 } }).toDestination();
    chargeSynth.volume.value = 15;
    function playChargeSound() { if (Tone.context.state !== 'running') { Tone.start(); } chargeSynth.triggerAttackRelease("A1", "4n"); } 
    const goblinHurtSynth = new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.005, decay: 0.1, sustain: 0.01, release: 0.05 } }).chain(new Tone.Filter(3000, "bandpass").toDestination());
    goblinHurtSynth.volume.value = -8;
    function playGoblinHurtSound() { if (Tone.context.state !== 'running') { Tone.start(); } goblinHurtSynth.triggerAttackRelease("16n"); }
    const defendSynth = new Tone.MembraneSynth({ pitchDecay: 0.02, octaves: 1, envelope: { attack: 0.005, decay: 0.2, sustain: 0.1, release: 0.2 } }).toDestination();
    defendSynth.volume.value = -10;
    function playDefendSound() { if (Tone.context.state !== 'running') { Tone.start(); } defendSynth.triggerAttackRelease("G3", "4n"); }

    // --- ANIMATION FUNCTIONS (omitted for brevity, assume they are still here) ---
    function animateDamage(targetElementId) {
        const target = document.getElementById(targetElementId);
        target.classList.add('shake-damage');
        setTimeout(() => { target.classList.remove('shake-damage'); }, 500);
    }
    function animateHeal(targetElementId) {
        const target = document.getElementById(targetElementId);
        target.classList.add('heal-glow');
        setTimeout(() => { target.classList.remove('heal-glow'); }, 500);
    }
    function animateMagic(targetElementId) {
        const target = document.getElementById(targetElementId);
        target.classList.add('magic-pulse');
        setTimeout(() => { target.classList.remove('magic-pulse'); }, 800);
    }
    function animateDefend(targetElementId) {
        const target = document.getElementById(targetElementId);
        target.classList.add('defend-glow');
        target.style.outline = "4px solid #3b82f6";
        target.style.outlineOffset = "4px";
        setTimeout(() => {
            target.classList.remove('defend-glow');
            target.style.outline = "none";
            target.style.outlineOffset = "0";
        }, 500);
    }
    
    // --- LEVELING SYSTEM FUNCTIONS ---

    function calculateXPForNextLevel(level) {
        // Simple exponential scaling: 100 * (1.5 ^ (level - 1))
        return Math.floor(100 * Math.pow(LEVEL_SCALING.xp_multiplier, level - 1));
    }

    function applyLevelUp() {
        player.level++;
        const currentLevel = player.level;
        
        // Calculate Stat Increases based on the new level
        const hpIncrease = LEVEL_SCALING.hp + Math.floor(currentLevel * 1.5); 
        const resourceIncrease = LEVEL_SCALING.resource + Math.floor(currentLevel * 0.5); 
        const attackIncrease = LEVEL_SCALING.attack;
        const defenseIncrease = LEVEL_SCALING.defense;

        player.maxHealth += hpIncrease;
        player.maxMana += resourceIncrease;
        player.maxStamina += resourceIncrease;
        player.attack += attackIncrease;
        player.magicAttack += attackIncrease;
        player.defense += defenseIncrease;

        // Restore to full health/resources upon leveling up
        player.health = player.maxHealth;
        player.mana = player.maxMana;
        player.stamina = player.maxStamina;

        // Calculate XP for next level
        player.xpToNextLevel = calculateXPForNextLevel(currentLevel + 1);

        log(`*** ${player.name} leveled up to LEVEL ${currentLevel}! ***`, true);
        log(`+${hpIncrease} HP, +${resourceIncrease} Resources, +${attackIncrease} Attack/Magic, +${defenseIncrease} Defense.`);
    }

    function checkLevelUp(xpGained) {
        player.xp += xpGained;
        
        let leveledUp = false;
        // Check for multiple levels if needed
        while (player.xp >= player.xpToNextLevel) {
            player.xp -= player.xpToNextLevel;
            applyLevelUp();
            leveledUp = true;
        }
        return leveledUp;
    }


    // --- ENEMY GENERATION (NEW) ---
    function generateEnemy(baseType, template, isBoss = false) {
        enemy = JSON.parse(JSON.stringify(template));

        const enemyVisual = document.getElementById('enemy-visual');
        
        // Remove previous visual changes
        enemyVisual.style.filter = 'none';
        enemyVisual.style.transform = 'scale(1.4)';
   

        if (isBoss) {
            // NORMAL BOSS VISUALS
            if(baseType != 'dragon'){    
                enemyVisual.style.filter = 'drop-shadow(0 0 15px #ffbf00) brightness(1.3) contrast(1.2)';
                enemyVisual.style.transform = 'scale(1.5)';
                log(`A formidable foe appears! You face the mighty ${enemy.name}!`, true);
            }
            // FINAL BOSS VISUALS
            else{
                enemyVisual.style.filter = 'drop-shadow(0 0 15px #ff0000ff) brightness(1.3) contrast(1.2)';
                enemyVisual.style.transform = 'scale(1.8)';
                log(`The Legendary Dragon appears! You face the legendary ${enemy.name}!`, true);
            }


        } else {
            // NORMAL ENEMY VARIATION
            const variation = Math.floor(Math.random() * 10) - 5; // -5 to +4 stat variation
            enemy.maxHealth = Math.max(10, enemy.maxHealth + variation);
            enemy.health = enemy.maxHealth;
            enemy.attack = Math.max(1, enemy.attack + Math.floor(variation / 2));
            
            // Random color tint for normal variation
            const tints = ['hue-rotate(60deg) saturate(1.5)', 'hue-rotate(180deg) brightness(1.2)', 'saturate(200%)'];
            enemyVisual.style.filter = tints[Math.floor(Math.random() * tints.length)];
        }
    }


    // --- GAME LOGIC ---

    function log(message, isImportant = false) {
        const logElement = document.getElementById('combat-log');
        const p = document.createElement('p');
        p.innerHTML = isImportant ? `<strong>>> ${message}</strong>` : `- ${message}`;
        logElement.prepend(p);
        if (logElement.scrollHeight > logElement.clientHeight) {
            logElement.scrollTop = 0;
        }
    }

    function decrementCooldowns(character) {
        if (character.healCD > 0) character.healCD--;
        if (character.defendCD > 0) character.defendCD--;
        if (character.magicCD > 0) character.magicCD--;
        if (character.chargeCD > 0) character.chargeCD--;
        if (character.chargeMagicCD > 0) character.chargeMagicCD--;
    }


    /** Updates the UI elements based on current character states and class. */
    function updateUI() {
        const isKnight = player.class === 'Knight';
        // Map button IDs to visibility/text based on class
        const actionMap = isKnight 
            ? { 'btn-magic': false, 'btn-heal': false, 'btn-defend': true, 'btn-charge': 'Charge Attack', 'btn-pass': true }
            : { 'btn-magic': true, 'btn-heal': true, 'btn-defend': false, 'btn-charge-magic': 'Magic Explode', 'btn-pass': true };

        // 1. Player Status Bar (UPDATED: Added Level)
        const playerHealthPercent = (player.health / player.maxHealth) * 100;

        document.getElementById('player-name').textContent = `${player.name} (Lvl ${player.level})`;
        document.getElementById('player-class-text').textContent = `Class: ${player.class}`;
        // document.getElementById('player-visual').textContent = player.emoji;
        document.getElementById("player-visual").querySelector(".playerImg").src = player.imgURL;
        
        // document.getElementById('player-hp-text').textContent = `${player.health} / ${player.maxHealth} HP`;

        document.getElementById('player-health-bar').style.width = `${Math.max(0, playerHealthPercent)}%`;
        document.getElementById('player-health-bar').style.backgroundColor = playerHealthPercent > 25 ? '#4caf50' : '#ff9800';
        const healthStyle = document.createElement('style');
        const healthBar = document.getElementById('player-health-bar');
        healthStyle.textContent = '#player-health-bar::after { content:"'+player.health+"/"+player.maxHealth+'";font-weight: 500;  font-size: 60%; text-shadow: 1px 1px 2px black; position: absolute; text-indent: 2px;}';
        healthBar.appendChild(healthStyle);

        document.getElementById('player-mana-bar').style.width = `${(player.mana / player.maxMana) * 100}%`;
        const manaStyle = document.createElement('style');
        const manaBar = document.getElementById('player-mana-bar');
        manaStyle.textContent = '#player-mana-bar::after { content:"'+player.mana+"/"+player.maxMana+'";font-weight: 500;  font-size: 60%; text-shadow: 1px 1px 2px black; position: absolute; text-indent: 2px;}';
        manaBar.appendChild(manaStyle);

        document.getElementById('player-stamina-bar').style.width = `${(player.stamina / player.maxStamina) * 100}%`;
        const staminaStyle = document.createElement('style');
        const staminaBar = document.getElementById('player-stamina-bar');
        staminaStyle.textContent = '#player-stamina-bar::after { content:"'+player.stamina+"/"+player.maxStamina+'";font-weight: 500;  font-size: 60%; text-shadow: 1px 1px 2px black; position: absolute; text-indent: 2px;}';
        staminaBar.appendChild(staminaStyle);   
        
        // 2. Action Buttons & Cooldown/Resource Check
        
        // Helper function to get action data for current class
        function getActionData(type) {
            if (isKnight) {
                if (type === 'attack') return { ...RESOURCE_COSTS.attack, cdKey: null };
                if (type === 'defend') return { ...RESOURCE_COSTS.defend, cdKey: 'defendCD' };
                if (type === 'charge') return { ...RESOURCE_COSTS.charge, cdKey: 'chargeCD' };
                if (type === 'pass') return { ...RESOURCE_COSTS.pass, cdKey: null }; 
            } else { // Mage
                if (type === 'attack') return { ...RESOURCE_COSTS.attack, cdKey: null };
                if (type === 'magic') return { ...RESOURCE_COSTS.magic, cdKey: 'magicCD' };
                if (type === 'heal') return { ...RESOURCE_COSTS.heal, cdKey: 'healCD' };
                if (type === 'charge-magic') return { ...RESOURCE_COSTS.magicExplode, cdKey: 'chargeMagicCD' }; 
                if (type === 'pass') return { ...RESOURCE_COSTS.pass, cdKey: null };
            }
            return null;
        }
        
        // 🗡️ 🔮 🛡️ 💥 ✨ 🚶
        const actionIcons = {
            'attack': '<img src="rpg_icons/Attack1.png">',
            'magic': '<img src="rpg_icons/MagicSpell1.png">',
            'defend': '<img src="rpg_icons/ShieldLargeT1.png">',
            'charge': '<img src="rpg_icons/ChargeAttack1.png">',
            'charge-magic': '<img src="rpg_icons/MagicSpell2.png">',
            'heal': '<img src="rpg_icons/HealSpell1.png">',
            'pass': '<img src="rpg_icons/X.png">'
        };

        const buttons = document.querySelectorAll('#action-buttons button');
        buttons.forEach(btn => {
            const btnId = btn.id;
            const actionType = btnId.replace('btn-', '');
            let actionData = getActionData(actionType);
            
            // Handle Visibility (Only for class-specific buttons)
            if (btnId === 'btn-magic' && !actionMap[btnId]) { btn.classList.add('hidden'); return; }
            if (btnId === 'btn-heal' && !actionMap[btnId]) { btn.classList.add('hidden'); return; }
            if (btnId === 'btn-defend' && !actionMap[btnId]) { btn.classList.add('hidden'); return; }

            if (btnId === 'btn-charge' && !actionMap[btnId]) { btn.classList.add('hidden'); return; }
            if (btnId === 'btn-charge-magic' && !actionMap[btnId]) { btn.classList.add('hidden'); return; }

            btn.classList.remove('hidden');

            const icon = actionIcons[actionType];
            let originalTitle = actionData.name;
            
            // For 'charge' button, differentiate the name based on the class for the initial tooltip
            if (actionType === 'charge') {
                 originalTitle = actionMap[btnId]; 
                 actionData.name = originalTitle; 
            }

            if (!actionData) {
                btn.disabled = false; // Always enabled if no cost/CD
                btn.style.opacity = 1.0;
                btn.innerHTML = icon; 
                btn.title = originalTitle; 
                return;
            }

            // // ADDING TO COOLDOWN COUNT TO Actions
            //     const styleBefore = document.createElement('style');
            //     styleBefore.textContent = '#btn-'+actionType+'::before{ content: "('+ actionData +')"; color: green; position: absolute; font-family: Arial; text-shadow: 1px 1px 3px black;';
            //     btn.appendChild(styleBefore);

            //     console.log('#btn-'+actionType);
            //     ////////////////////////////////////////

            const cd = player[actionData.cdKey];
            const resource = actionData.resource;
            const amount = actionData.amount;
            
            // Check Cooldown
            if (cd > 0) {
                btn.disabled = true;
                btn.title = `${originalTitle} (CD: ${cd})`; // Update tooltip with cooldown
                btn.innerHTML = icon;
                btn.style.opacity = 0.6;

                const style = document.createElement('style');
                style.textContent = '#'+btnId+'::after {content: "CD:'+ cd +'"; color: red; position: absolute; font-family: Arial; background-color: rgba(75, 75, 75, 0.6); padding: 5px; text-shadow: 1px 1px 3px black; backdrop-filter: blur(5px)}';
                btn.appendChild(style);

            // Check Resources
            } else if (resource && player[resource] < amount) {
                btn.disabled = true;
                btn.title = `${originalTitle} (Need ${amount} ${resource.toUpperCase()})`; // Update tooltip with resource need
                btn.innerHTML = icon;
                btn.style.opacity = 0.6;
            // Ready to use
            } else {
                btn.disabled = false;
                btn.title = originalTitle; // Reset tooltip to original name
                btn.innerHTML = icon;
                btn.style.opacity = 1.0;
            }
        });


        // 3. Enemy UI (Only visible in combat)
        if (gameState.screen === 'combat') {
            const enemyHealthPercent = (enemy.health / enemy.maxHealth) * 100;
            document.getElementById('enemy-name').textContent = `${enemy.name} (Lvl ${enemy.level})`;
            document.getElementById('enemy-threat').textContent = `Threat Level: ${enemy.threat}`;
            // document.getElementById('enemy-visual').textContent = enemy.emoji;

            document.getElementById("enemy-visual").querySelector(".enemyImg").src = enemy.imgURL;

            // document.getElementById('enemy-hp-text').textContent = `${enemy.health} / ${enemy.maxHealth} HP`;
            document.getElementById('enemy-health-bar').style.width = `${Math.max(0, enemyHealthPercent)}%`;
            document.getElementById('enemy-health-bar').style.backgroundColor = enemyHealthPercent > 25 ? '#ef4444' : '#ff9800';
            const enemyHealthStyle = document.createElement('style');
            const enemyHealthBar = document.getElementById('enemy-health-bar');
            enemyHealthStyle.textContent = '#enemy-health-bar::after { content:"'+enemy.health+"/"+enemy.maxHealth+'";font-weight: 500;  font-size: 60%; text-shadow: 1px 1px 2px black; position: absolute; text-indent: 2px;}';
            enemyHealthBar.appendChild(enemyHealthStyle);


            document.getElementById('enemy-mana-bar').style.width = `${(enemy.mana / enemy.maxMana) * 100}%`;
            const enemyManaStyle = document.createElement('style');
            const enemyManaBar = document.getElementById('enemy-mana-bar');
            enemyManaStyle.textContent = '#enemy-mana-bar::after { content:"'+enemy.mana+"/"+enemy.maxMana+'";font-weight: 500;  font-size: 60%; text-shadow: 1px 1px 2px black; position: absolute; text-indent: 2px;}';
            enemyManaBar.appendChild(enemyManaStyle);
        }

        // Check for Game Over condition
        if (player.health <= 0) {
            endGame(false);
        } else if (enemy.health <= 0 && gameState.screen === 'combat') {
            endGame(true);
        }
    }

    /** Manages the state and visibility of the different screens. */
    function renderScreen() {
        document.getElementById('menu-screen').classList.add('hidden');
        document.getElementById('selection-screen').classList.add('hidden');
        document.getElementById('map-screen').classList.add('hidden'); 
        document.getElementById('rest-screen').classList.add('hidden'); 
        document.getElementById('combat-screen').classList.add('hidden');
        document.getElementById('result-screen').classList.add('hidden');
        document.getElementById('shop-screen').classList.add('hidden');

        switch (gameState.screen) {
            case 'menu':
                document.getElementById('menu-screen').classList.remove('hidden');
                break;
            case 'selection':
                document.getElementById('selection-screen').classList.remove('hidden');
                break;
            case 'map': 
                document.getElementById('map-screen').classList.remove('hidden');
                break;
            case 'rest': 
                document.getElementById('rest-screen').classList.remove('hidden');
                break;
            case 'combat':
                document.getElementById('combat-screen').classList.remove('hidden');
                break;
            case 'result':
                document.getElementById('result-screen').classList.remove('hidden');
                break;
            case 'shop':
                document.getElementById('shop-screen').classList.remove('hidden');
                break;
        }
    }
    
    /** Shows the character selection screen. */
    function showSelectionScreen() {
        gameState.screen = 'selection';
        renderScreen();
    }

    /** Selects character and moves to the map. */
    function selectCharacter(classType) {
        // Deep copy the base stats
        if (classType === 'knight') {
            player = JSON.parse(JSON.stringify(KNIGHT_STATS));
        } else if (classType === 'mage') {
            player = JSON.parse(JSON.stringify(MAGE_STATS));
        } else {
            console.error("Invalid class selected.");
            return;
        }

        // Initialize XP for the first level
        player.xpToNextLevel = calculateXPForNextLevel(player.level + 1);
        
        // Reset location state for a new expedition
        currentLocationEnemyType = null;
        killsInLocation = 0;

        log(`A powerful ${player.class} (${player.name}) starts their expedition!`, true);
        showMap();
    }

    function showMenu(gameFinished = false) {

        if(gameFinished){
            const finalEndExpeditionBtn = document.getElementById('finalEndExpeditionBtn');
            finalEndExpeditionBtn.remove();

            const contBtn = document.getElementById("btn-continue-expedition");
            contBtn.style.display = 'block';
        }

        gameState.screen = 'menu';
        // Clear log for fresh start
        document.getElementById('combat-log').innerHTML = '<p>The arena is set. Choose your action, hero.</p>';
        
        // Reset location state when returning to the main menu
        currentLocationEnemyType = null;
        killsInLocation = 0;
        
        renderScreen();
    }
    
    // UPDATED: Handles the Town/Rest action and displays XP
    function showRest() {
        gameState.screen = 'rest';
        
        // Full Heal and Resource Restore
        const healthRecovered = player.maxHealth - player.health;
        const manaRecovered = player.maxMana - player.mana;
        const staminaRecovered = player.maxStamina - player.stamina;

        player.health = player.maxHealth;
        player.mana = player.maxMana;
        player.stamina = player.maxStamina;

        // Reset all cooldowns
        player.healCD = 0;
        player.defendCD = 0;
        player.magicCD = 0;
        player.chargeCD = 0;
        player.chargeMagicCD = 0;
        player.isDefending = false;

        // Update Rest Screen UI
        document.getElementById('rest-message').textContent = 
            `You feel refreshed! Recovered: ${healthRecovered} HP, ${manaRecovered} MP, ${staminaRecovered} SP.`;
        
        document.getElementById('rest-level').textContent = player.level;
        document.getElementById('rest-xp').textContent = player.xp;
        document.getElementById('rest-xp-next').textContent = player.xpToNextLevel;
        document.getElementById('rest-hp').textContent = `${player.health} / ${player.maxHealth}`;
        document.getElementById('rest-mana').textContent = `${player.mana} / ${player.maxMana}`;
        document.getElementById('rest-stamina').textContent = `${player.stamina} / ${player.maxStamina}`;
        
        // Reset location state
        currentLocationEnemyType = null;
        killsInLocation = 0;

        renderScreen();
    }

    // UPDATED: Shows the Map screen and updates enemy levels
    function showMap() {
        gameState.screen = 'map';
        renderScreen();
        
        // Clean up result screen buttons (ensure only the fixed one remains)
        const ventureDeeperBtn = document.getElementById('btn-venture-deeper');
        const campBtn = document.getElementById('btn-camp');
        if (ventureDeeperBtn && campBtn) {
            ventureDeeperBtn.remove();
            campBtn.remove();
        }

        // Update HP text on the map (now includes Level)
        document.getElementById('map-player-hp').textContent = `Lvl ${player.level} | ${player.health} / ${player.maxHealth} HP`;
        
        // Update enemy levels on the map locations
        const locations = document.querySelectorAll('.map-location');
        locations.forEach(loc => {
            const enemyType = loc.getAttribute('data-enemy-type');
            if (enemyType && ENEMY_TEMPLATES[enemyType]) {
                const level = ENEMY_TEMPLATES[enemyType].level;
                const levelElement = loc.querySelector('.location-level');
                if (levelElement) {
                    levelElement.textContent = `Lvl ${level}`;
                }
            }
        });
    }

    /** Starts a combat encounter. (UPDATED to handle 'venturing deeper' and boss chance) */
    function startEncounter(enemyType, venturingDeeper = false) {
        
        currentLocationEnemyType = enemyType;
        let template = ENEMY_TEMPLATES[enemyType];
        let isBoss = false;
        
        //IF NOT THE FINAL BOSS LOCATION
        if(currentLocationEnemyType != 'dragon')
        {
            // Check for Boss Encounter if 'venturing deeper'
            if (venturingDeeper) {
            // Boss chance: 10% base + 10% per kill, maxing at 60% chance (5 kills + base)
                const bossChance = 0.10 + (Math.min(5, killsInLocation) * 0.10); 
                
                if (Math.random() < bossChance) {
                    template = ENEMY_BOSS_TEMPLATES[enemyType];
                    isBoss = true;
                    // If boss fight is triggered, reset the kill counter regardless of outcome
                    // to make the next boss harder to trigger
                    killsInLocation = 0; 
                }
            }
        }
        // FINAL BOSS LOCATION
        else{
            template = ENEMY_BOSS_TEMPLATES[enemyType];
            isBoss = true;
        }
        
        // Generate the enemy (with variations if normal)
        generateEnemy(enemyType, template, isBoss);

        gameState.screen = 'combat';
        gameState.turn = 'player';

        // Clear log
        document.getElementById('combat-log').innerHTML = '<p>The arena is set. Choose your action, hero.</p>';
        updateUI();
        renderScreen();
        
        log(`You ventured into the ${enemy.name} territory! A battle begins!`, true);
    }


    /** Player chooses an action. Note: 'charge' is used for both Knight's Charge and Mage's Explode. */
    function playerAction(type) {
        if (gameState.turn !== 'player') {
            log('Wait for your turn, hero!');
            return;
        }

        // Ensure the visual is not tinted or scaled from a previous turn
        document.getElementById('player-visual').style.filter = 'none';

        const isKnight = player.class === 'Knight';
        let actionKey = type;
        if (!isKnight && type === 'charge-magic') {
            actionKey = 'magicExplode'; // Mage's heavy attack
        }
        
        const cost = RESOURCE_COSTS[actionKey];
        const cdKey = COOLDOWN_MAPPING[player.class.toLowerCase()][actionKey] || null;

        // 1. Check Resources & Cooldowns (Defend is exempt)
        
            if (cost.resource && player[cost.resource] < cost.amount) {
                log(`Not enough ${cost.resource.toUpperCase()} for ${cost.name || type}!`);
                updateUI(); 
                return;
            }
            if (cdKey && player[cdKey] > 0) {
                log(`${(cost.name || type).split(' ')[0]} is on cooldown for ${player[cdKey]} more turns!`);
                updateUI();
                return;
            }

            // Apply Resource Cost and Set Cooldown
            if (cost.resource) {
                player[cost.resource] = Math.max(0, player[cost.resource] - cost.amount);
            }
            if (cdKey) {
                player[cdKey] = cost.cd;
            }
        


        // Disable buttons during action phase
        document.querySelectorAll('#action-buttons button').forEach(btn => btn.disabled = true);
        
        // 2. Execute Action
        
        if (type === 'attack') {
            if (Math.random() < MISS_CHANCE) {
                log(`${player.name} attacks but misses the ${enemy.name}! (Used ${cost.amount} SP)`, true);
                playMissSound();
            } else {
                const damage = Math.max(1, player.attack - enemy.defense + Math.floor(Math.random() * 5));
                enemy.health = Math.max(0, enemy.health - damage);
                log(`${player.name} strikes the ${enemy.name} for ${damage} damage! (Used ${cost.amount} SP)`);
                playAttackSound();
                animateDamage('enemy-visual');
            }
        } 
        
        else if (type === 'defend') { // Knight only
            player.isDefending = true;
            log(`${player.name} raises their shield and prepares to DEFEND! Damage will be halved next turn.`, true);
            playDefendSound();
            animateDefend('player-visual');
        } 
        
        else if (type === 'heal') { // Mage only
            const healAmount = 20 + Math.floor(Math.random() * 8);
            player.health = Math.min(player.maxHealth, player.health + healAmount);
            log(`${player.name} uses Spirit to recover ${healAmount} health. (Used ${cost.amount} MP)`);
            playHealSound();
            animateHeal('player-visual');
        } 
        
        else if (type === 'magic') { // Mage only
            if (Math.random() < MISS_CHANCE) {
                log(`${player.name} casts a minor spell, but it dissipates into the air! (Used ${cost.amount} MP)`, true);
                playMissSound();
            } else {
                const damage = Math.max(5, player.magicAttack * cost.damageMult + Math.floor(Math.random() * 8));
                enemy.health = Math.max(0, enemy.health - damage);
                log(`${player.name} unleashes Shadow Bolt for ${Math.round(damage)} magic damage! (Used ${cost.amount} MP)`);
                playMagicSound();
                animateMagic('enemy-visual');
            }
        } 
        
        else if (actionKey === 'charge' || actionKey === 'magicExplode') {
             if (Math.random() < MISS_CHANCE * 0.5) { 
                log(`${player.name} winds up a powerful attack, but the ${enemy.name} deftly dodges! (Used ${cost.amount} ${cost.resource.toUpperCase()})`);
                playMissSound();
            } else {
                // Calculate based on class's relevant stat
                const baseStat = isKnight ? player.attack : player.magicAttack;
                const baseDamage = baseStat * cost.damageMult; 
                const damage = Math.max(10, baseDamage - enemy.defense + Math.floor(Math.random() * 10));
                enemy.health = Math.max(0, enemy.health - damage);
                
                log(`${player.name} unleashes a devastating ${cost.name} for ${Math.round(damage)} damage! (Used ${cost.amount} ${cost.resource.toUpperCase()})`);

                if(isKnight) playChargeSound(); else playChargeMagicSound();
                playGoblinHurtSound(); 

                if(isKnight) animateDamage('enemy-visual'); else animateMagic('enemy-visual');
            }
        } else if (type === 'pass') {
             log(`${player.name} chooses to wait and observe...`);
        }

        updateUI();

        // Advance turn logic
        if (player.health > 0 && enemy.health > 0) {
            gameState.turn = 'enemy';
            // Decrement player cooldowns here
            decrementCooldowns(player); 
            setTimeout(enemyTurn, type === 'defend' ? 1000 : 1500); 
        } else {
            document.querySelectorAll('#action-buttons button').forEach(btn => btn.disabled = false);
        }
    }

    /** Enemy performs its action. */
    function enemyTurn() {
        if (gameState.screen !== 'combat' || enemy.health <= 0) {
            document.querySelectorAll('#action-buttons button').forEach(btn => btn.disabled = false);
            return;
        }
        
        // Ensure the visual is not tinted or scaled from a previous turn
        document.getElementById('enemy-visual').style.filter = 'none';

        const ENEMY_HEAL_COST = 15;
        // Enemy only heals if it has Mana, is below 30% HP, and passes a 60% check.
        const shouldHeal = enemy.maxMana > 0 && enemy.health <= enemy.maxHealth * 0.3 && enemy.mana >= ENEMY_HEAL_COST && Math.random() < 0.6; 

        if (shouldHeal) {
            // ENEMY HEALS
            enemy.mana = Math.max(0, enemy.mana - ENEMY_HEAL_COST);
            const healAmount = 8 + Math.floor(Math.random() * 6);
            enemy.health = Math.min(enemy.maxHealth, enemy.health + healAmount);
            log(`${enemy.name} concentrates, recovering ${healAmount} health!`, true);
            playHealSound();
            animateHeal('enemy-visual'); 
        } else {
            // ENEMY ATTACKS
            if (Math.random() < MISS_CHANCE) {
                log(`${enemy.name} attacks but misses ${player.name}!`, true);
                playMissSound();
            } else {
                const rawDamage = Math.max(1, enemy.attack - player.defense + Math.floor(Math.random() * 3));
                let finalDamage = rawDamage;

                // CHECK FOR DEFEND STATUS
                if (player.isDefending) { 
                    finalDamage = Math.max(1, Math.floor(rawDamage * 0.5)); // 50% damage reduction, minimum 1
                    log(`${player.name}'s defense holds firm, reducing the attack from ${rawDamage} to ${finalDamage} damage!`, true);
                }

                player.health = Math.max(0, player.health - finalDamage);

                log(`${enemy.name} retaliates and hits ${player.name} for ${finalDamage} damage!`, true);

                playAttackSound();
                animateDamage('player-visual');
            }
        }
        
        updateUI();

        // 3. Advance Turn
        if (player.health > 0 && enemy.health > 0) {
            gameState.turn = 'player';
            log('Your turn, hero. Stamina and Mana regenerated slightly.');
            
            // Defend state reset
            if (player.isDefending) {
                player.isDefending = false; 
            }

            // Passive Resource Regeneration (Player)
            player.stamina = Math.min(player.maxStamina, player.stamina + 5);
            player.mana = Math.min(player.maxMana, player.mana + 3);
            
            // Enemy passive mana regen
            enemy.mana = Math.min(enemy.maxMana, enemy.mana + 5);

            updateUI();
            document.querySelectorAll('#action-buttons button').forEach(btn => btn.disabled = false);
        } else {
            document.querySelectorAll('#action-buttons button').forEach(btn => btn.disabled = false);
        }
    }


    //RESULT SCENE HERE

    // Initial render on load
    window.onload = () => {
        // Run showMap once to populate the enemy levels even if we start at the menu
        showMap(); 
        gameState.screen = 'menu';
        renderScreen();
    };