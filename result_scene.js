let killsInLocation = 0;
let totalKillsInLocation = 0;
let bossKillsInLocation = 0;


/** Ends the game and shows the result screen. (UPDATED: Fixed button insertion) */
function endGame(playerWon) {
    gameState.screen = 'result';
    const resultMessage = document.getElementById('result-message');
    const resultDetails = document.getElementById('result-details');
    const continueBtn = document.getElementById('btn-continue-expedition');
    const resultScreen = document.getElementById('result-screen');

    // Clean up previous dynamic buttons
    const oldVentureBtn = document.getElementById('btn-venture-deeper');
    if (oldVentureBtn) oldVentureBtn.remove();
    
    // Ensure enemy visual filter is reset on the map/rest screen transition
    document.getElementById('enemy-visual').style.filter = 'none';
    document.getElementById('enemy-visual').style.transform = 'scale(1)';


    if (playerWon) {
        const xpGained = enemy.xpValue;
        const preLevel = player.level;
        const leveledUp = checkLevelUp(xpGained);

        // Reset all cooldowns
        player.healCD = 0;
        player.defendCD = 0;
        player.magicCD = 0;
        player.chargeCD = 0;
        player.chargeMagicCD = 0;
        player.isDefending = false;
        
        // Increment kill counter only if it was a normal enemy fight
        if (enemy.threat !== 'BOSS') {
            killsInLocation++;
            totalKillsInLocation++;
            mobsKills++;
        } 
        else if(enemy.threat == 'BOSS') {
            // If the player won a boss fight, reset the counter
            killsInLocation = 0;
            bossKillsInLocation++;

            switch(currentLocationEnemyType){
                case 'bat': boss1Kills++; break;
                case 'goblin': boss2Kills++; break;
                case 'ogre': boss2Kills++; break;
            }
        }

        

        resultMessage.textContent = 'VICTORY!';
        resultMessage.classList.add('text-green-400');
        resultMessage.classList.remove('text-red-400'); 
        

        if(currentLocationEnemyType != "dragon"){
            resultDetails.innerHTML = `You have vanquished the ${enemy.name}!`;
            resultDetails.innerHTML += `<br>You gained <strong>${xpGained} XP!</strong>`;

            if (leveledUp) {
                    resultDetails.innerHTML += `<br>You leveled up from <strong>Level ${preLevel}</strong> to <strong>Level ${player.level}</strong>!`;
            } else {
                    resultDetails.innerHTML += `<br>Next Level (${player.level + 1}): ${player.xp} / ${player.xpToNextLevel} XP`;
            }

            const bossChance = 0.10 + (Math.min(5, killsInLocation) * 0.10);
            resultDetails.innerHTML += `<br>Next encounter boss chance: <strong>${(bossChance * 100).toFixed(0)}%</strong>.`;
        }
        
        else{
            resultDetails.innerHTML = `You have vanquished the The Legendary Dragon ${enemy.name}! 
            <br>You have saved the world of Shadowland!
            <br>Thank you Hero!`;
        }

        
        resultDetails.innerHTML += `<br><br>Kills in Location: <strong>${totalKillsInLocation}</strong>.`;
        resultDetails.innerHTML += `<br><br>Boss Kills: <strong>${bossKillsInLocation}</strong>.`;

        


        // 1. Setup the new "Venture Deeper" button (FIXED: Reduced font size using text-lg and py-2)
        if (currentLocationEnemyType != "dragon") {
            const ventureDeeperBtn = document.createElement('button');
            

            //VENTURE DEEPER BUTTON
            ventureDeeperBtn.id = 'btn-venture-deeper';
            // Using text-lg and py-2 to override the previous large font/padding
            ventureDeeperBtn.className = 'rpg-button w-full bg-red-700 hover:bg-red-600 shadow-red-900 text-lg py-2'; 
            ventureDeeperBtn.textContent = 'Venture Deeper (Fight Another)';
            ventureDeeperBtn.onclick = () => startEncounter(currentLocationEnemyType, true); 
  
            // Append the new button before the continue button
            resultScreen.insertBefore(ventureDeeperBtn, continueBtn);

            // 2. Update the "Return to Map" button
                continueBtn.textContent = 'Return to Map (Leave Area)';
                continueBtn.onclick = () => {
                killsInLocation = 0; // Reset counter when explicitly leaving
                currentLocationEnemyType = null;
                bossKillsInLocation = 0;
                totalKillsInLocation = 0;
                showMap();
        };
        }

        
        

    } else {
        // Player lost - retreat automatically
        killsInLocation = 0;
        currentLocationEnemyType = null;

        resultMessage.textContent = 'DEFEAT...';
        resultMessage.classList.add('text-red-400');
        resultMessage.classList.remove('text-green-400');
        resultDetails.textContent = `You were defeated by the ${enemy.name}. You retreat safely to the Map.`;

        // Setup the "Return to Map" button for defeat
        continueBtn.textContent = 'Return to Map';
        continueBtn.onclick = showMap;
    }

    if (currentLocationEnemyType == "dragon") {
        const contBtn = document.getElementById("btn-continue-expedition");
        const parentScreen = document.getElementById("result-screen"); 

        contBtn.style.display = 'none';

        const menuBtn = document.createElement("button");

        menuBtn.setAttribute('id','finalEndExpeditionBtn');
        menuBtn.setAttribute('class','rpg-button w-full text-xl py-2');
        menuBtn.setAttribute('onclick','showMenu(true)');
        menuBtn.textContent = "End Expedition"
        parentScreen.appendChild(menuBtn);
    }

    document.querySelectorAll('#action-buttons button').forEach(btn => btn.disabled = false);
    renderScreen();
}